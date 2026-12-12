import fs from 'node:fs';
import path from 'node:path';

import { logger } from '@docusaurus/logger';
import type {
  Definition,
  Heading,
  ImageReference,
  Link,
  LinkReference,
  Paragraph,
  Root,
  RootContent,
} from 'mdast';
import { toString } from 'mdast-util-to-string';
import { remark } from 'remark';
import remarkGfm from 'remark-gfm';
import type { Node } from 'unist';
import { visitParents } from 'unist-util-visit-parents';
import type { VFile } from 'vfile';

/**
 * This transformer renders the API members that a class inherits from its
 * parent class, based on the `## Class: Child extends `Parent`` heading that
 * the Electron API docs use.
 *
 * For every such class doc, the parent doc is resolved as a sibling file
 * (`BaseWindow` -> `base-window.md`), parsed, and every member the child does
 * not already declare in the same section (Static Methods, Static Properties,
 * Instance Events, Instance Properties, Instance Methods) is copied into the
 * child's matching section with an "Inherited from" note. The whole `extends`
 * chain is walked, and the nearest ancestor wins on duplicates.
 *
 * Because members that the child already documents are never injected, the
 * transform is a no-op for docs that duplicate their parent's sections (as
 * `browser-window.md` does today), which keeps all existing anchors intact.
 *
 * Sections and members are matched by their English heading forms. If the
 * child or any ancestor has a depth-3 heading under its class heading that is
 * neither one of those sections nor the constructor (e.g. a translated
 * "Instanzmethoden" on a partially translated locale), or a member heading
 * in one of those sections that is not in the `Event: 'name'` or
 * `receiver.member` form (e.g. a translated "Ereignis: 'close'"), the page is
 * left untouched: the child's declared members could not be compared
 * reliably, and injecting would duplicate them.
 *
 * This plugin must run in `beforeDefaultRemarkPlugins`, ahead of the built-in
 * Docusaurus heading/TOC plugins and of the other `api-*` transformers, so
 * that injected headings receive ids and TOC entries and injected bodies go
 * through the same admonition, label, history and link transforms.
 *
 * Search indexing note: Algolia DocSearch caps records per page. For
 * `BrowserWindow` the record count is unchanged today (it renders the same
 * members as before). Pages that gain members (`WebContentsView`, `ImageView`)
 * are small. A follow-up could exclude injected members from the crawler with
 * the `api-inherited-member` class, like `api-options-class.ts` does for
 * option lists.
 */
export default function attacher() {
  return transformer;
}

/**
 * Member sections of a class doc, in the order in which a missing section is
 * inserted into a child doc.
 */
const SECTIONS = [
  'Static Methods',
  'Static Properties',
  'Instance Events',
  'Instance Properties',
  'Instance Methods',
] as const;

type SectionName = (typeof SECTIONS)[number];

/** Class name added to the `hProperties` of every injected member heading. */
export const INHERITED_MEMBER_CLASS = 'api-inherited-member';

/** Class name of the "Inherited from" note paragraph under an injected member. */
export const INHERITED_FROM_CLASS = 'api-inherited-from';

const CLASS_HEADING = /^Class:\s+([\w$]+)(?:\s+extends\s+([\w$]+))?\s*$/;
const EVENT_HEADING = /^Event:\s*'([^']+)'/;
const RECEIVER_MEMBER = /^([\w$]+)\.([\w$]+)/;
const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---\r?\n/;
/**
 * An explicit heading ID at the end of a heading's text. `yarn i18n:upload`
 * writes one on every heading, so translated docs come back with them. It is
 * `{/* #id *\/}` in a tree parsed as GFM, where it is plain text, and
 * `/* #id *\/` in an MDX tree, where it is the value of an expression node.
 */
const HEADING_ID = /\s*\{?\/\*\s*#(\S+)\s*\*\/\}?\s*$/;

interface Member {
  key: string;
  heading: Heading;
  body: RootContent[];
  /**
   * Id of the member heading on its own page, set for ancestor members only,
   * e.g. `wincontentview` on `base-window.md`
   */
  anchor?: string;
}

interface ClassInfo {
  headingIndex: number;
  className: string;
  parentName?: string;
}

interface ClassDoc extends ClassInfo {
  /** e.g. `win` in `win.setBounds()`, used to rewrite instance member headings */
  receiver: string;
  sections: Map<SectionName, Member[]>;
  /** Reference-style link definitions, by identifier */
  definitions: Map<string, Definition>;
  /**
   * Depth-3 headings of the class that are neither a member section nor the
   * constructor, and member headings whose key cannot be parsed, such as
   * translated section or event names
   */
  unknownHeadings: string[];
}

interface AncestorDoc extends ClassDoc {
  filePath: string;
}

/**
 * Parsed ancestor docs by absolute path (`null` when the file does not exist).
 * Lives for the whole process: with `yarn start`, edits to a parent doc show
 * up in its children only after a restart.
 */
const ancestorCache = new Map<string, AncestorDoc | null>();

function isHeading(node: Node): node is Heading {
  return node.type === 'heading';
}

/** The text of `heading`, without its explicit heading ID if it has one. */
function headingText(heading: Heading): string {
  return toString(heading).replace(HEADING_ID, '').trim();
}

/** The explicit ID of `heading`, e.g. `viewgetbounds`, if it has one. */
function explicitHeadingId(heading: Heading): string | undefined {
  return HEADING_ID.exec(toString(heading))?.[1];
}

/**
 * Removes the explicit ID from the end of a heading parsed as GFM. Docusaurus
 * only reads it from an MDX expression node, so as text it would be rendered.
 */
function removeHeadingId(heading: Heading) {
  const last = heading.children.at(-1);
  if (last?.type !== 'text') return;
  last.value = last.value.replace(HEADING_ID, '');
  if (!last.value) heading.children.pop();
}

function isSectionName(value: string): value is SectionName {
  return (SECTIONS as readonly string[]).includes(value);
}

function isApiDoc(filePath: string | undefined): boolean {
  return (
    typeof filePath === 'string' &&
    filePath.endsWith('.md') &&
    path.basename(path.dirname(filePath)) === 'api'
  );
}

/** A constructor heading, e.g. ### `new BrowserWindow([options])` */
function isConstructorHeading(heading: Heading, className: string): boolean {
  const [first] = heading.children;
  return (
    first?.type === 'inlineCode' && first.value.startsWith(`new ${className}(`)
  );
}

/** `BaseWindow` -> `base-window` */
function kebabCase(name: string): string {
  return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

function findClassInfo(
  tree: Root,
  expectedClassName?: string,
): ClassInfo | undefined {
  for (const [index, node] of tree.children.entries()) {
    if (!isHeading(node) || node.depth !== 2) continue;
    const match = CLASS_HEADING.exec(headingText(node));
    if (!match) continue;
    const [, className, parentName] = match;
    if (expectedClassName && className !== expectedClassName) continue;
    return { headingIndex: index, className, parentName };
  }
  return undefined;
}

/** Index of the first heading of `depth` or shallower after `start`. */
function findNextHeading(tree: Root, start: number, depth: number): number {
  for (let i = start; i < tree.children.length; i++) {
    const node = tree.children[i];
    if (isHeading(node) && node.depth <= depth) return i;
  }
  return tree.children.length;
}

/**
 * Normalizes a member heading into a key that is stable across receivers and
 * class names, so that `win.setBounds(bounds)` and `window.setBounds(bounds)`
 * or `BaseWindow.fromId(id)` and `BrowserWindow.fromId(id)` compare equal.
 * Returns `undefined` for a heading in neither the `Event: 'name'` (events)
 * nor the `receiver.member` (everything else) form.
 */
function memberKey(section: SectionName, heading: Heading): string | undefined {
  if (section === 'Instance Events') {
    const match = EVENT_HEADING.exec(headingText(heading));
    return match ? `event:${match[1]}` : undefined;
  }
  const [first] = heading.children;
  if (first?.type !== 'inlineCode') return undefined;
  return RECEIVER_MEMBER.exec(first.value)?.[2];
}

function readClassDoc(tree: Root, info: ClassInfo): ClassDoc {
  const sections = new Map<SectionName, Member[]>();
  const definitions = new Map<string, Definition>();
  const unknownHeadings: string[] = [];
  let receiver: string | undefined;

  for (const node of tree.children) {
    if (node.type === 'definition') definitions.set(node.identifier, node);
  }

  const classEnd = findNextHeading(tree, info.headingIndex + 1, 2);
  let section: SectionName | undefined;
  let member: Member | undefined;

  for (let i = info.headingIndex + 1; i < classEnd; i++) {
    const node = tree.children[i];
    if (isHeading(node) && node.depth === 3) {
      const text = headingText(node);
      section = isSectionName(text) ? text : undefined;
      member = undefined;
      if (!section && !isConstructorHeading(node, info.className)) {
        unknownHeadings.push(text);
      }
    } else if (isHeading(node) && node.depth === 4) {
      member = undefined;
      if (!section) continue;
      const key = memberKey(section, node);
      if (key === undefined) {
        unknownHeadings.push(headingText(node));
        continue;
      }
      member = { key, heading: node, body: [] };
      if (!sections.has(section)) sections.set(section, []);
      sections.get(section).push(member);
      if (
        !receiver &&
        (section === 'Instance Methods' || section === 'Instance Properties')
      ) {
        const [first] = node.children;
        if (first?.type === 'inlineCode') {
          receiver = RECEIVER_MEMBER.exec(first.value)?.[1];
        }
      }
    } else if (member && node.type !== 'definition') {
      // Link definitions usually trail the last member; they are carried over
      // separately, only when an injected body references them.
      member.body.push(node);
    }
  }

  return {
    ...info,
    // A class without instance members of its own has no receiver; inherited
    // headings then keep the ancestor's receiver rather than inventing one.
    receiver: receiver ?? '',
    sections,
    definitions,
    unknownHeadings,
  };
}

function loadAncestorDoc(
  filePath: string,
  className: string,
): AncestorDoc | null {
  if (ancestorCache.has(filePath)) {
    return ancestorCache.get(filePath);
  }

  let doc: AncestorDoc | null = null;
  if (fs.existsSync(filePath)) {
    // The parent doc is parsed with plain GFM rather than MDX. Member bodies
    // in the Electron API docs are plain Markdown, and any stray `html` node
    // is dropped by the MDX compiler anyway.
    const markdown = fs
      .readFileSync(filePath, 'utf-8')
      .replace(FRONTMATTER, '');
    const tree = remark().use(remarkGfm).parse(markdown);
    const info = findClassInfo(tree, className);
    if (info) {
      doc = { ...readClassDoc(tree, info), filePath };
      const ids = headingIds(tree);
      for (const member of [...doc.sections.values()].flat()) {
        member.anchor = ids.get(member.heading);
      }
    }
  }

  ancestorCache.set(filePath, doc);
  return doc;
}

/**
 * Walks the `extends` chain starting at `parentName`, nearest ancestor first.
 * Stops at the first ancestor without a sibling doc (e.g. `EventTarget`).
 */
function collectAncestors(
  dir: string,
  childName: string,
  parentName: string,
): AncestorDoc[] {
  const ancestors: AncestorDoc[] = [];
  const visited = new Set([childName]);
  let current: string | undefined = parentName;

  while (current) {
    if (visited.has(current)) {
      logger.warn(
        `Circular class inheritance detected at ${current} while resolving ${childName}. Stopping.`,
      );
      break;
    }
    visited.add(current);
    const doc = loadAncestorDoc(
      path.join(dir, `${kebabCase(current)}.md`),
      current,
    );
    if (!doc) break;
    ancestors.push(doc);
    current = doc.parentName;
  }

  return ancestors;
}

/** Visits `nodes` and all of their descendants. */
function visitAll(nodes: Node[], visitor: (node: Node) => void) {
  visitParents({ type: 'root', children: nodes } as Root, visitor);
}

/**
 * Deep-clones a node so that cached ancestor trees are never mutated, and
 * drops `position` data that would otherwise point into the wrong file.
 */
function cloneNode<T extends Node>(node: T): T {
  const clone = structuredClone(node);
  visitAll([clone], (current) => delete current.position);
  return clone;
}

function replacePrefix(value: string, from: string, to: string): string {
  return value.startsWith(from) ? `${to}${value.slice(from.length)}` : value;
}

/** Collects the identifiers of every reference-style link in `nodes`. */
function collectReferences(nodes: Node[], identifiers: Set<string>) {
  visitAll(nodes, (node) => {
    if (node.type === 'linkReference' || node.type === 'imageReference') {
      identifiers.add((node as LinkReference | ImageReference).identifier);
    }
  });
}

/**
 * The explicit id of `heading`, or else an approximation of the id that
 * Docusaurus generates with github-slugger, e.g. `win.setBounds(bounds)` ->
 * `winsetboundsbounds`.
 */
function slug(heading: Heading): string {
  const explicitId = explicitHeadingId(heading);
  if (explicitId) return explicitId;
  return headingText(heading)
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
    .replace(/ /g, '-');
}

/**
 * The ids of every heading in `tree`, in document order, as Docusaurus
 * assigns them on that page: github-slugger suffixes a repeated id with
 * `-1`, `-2`, and so on.
 */
function headingIds(tree: Root): Map<Heading, string> {
  const ids = new Map<Heading, string>();
  const occurrences = new Map<string, number>();
  visitParents(tree, 'heading', (heading: Heading) => {
    const base = slug(heading);
    let id = base;
    while (occurrences.has(id)) {
      const count = occurrences.get(base) + 1;
      occurrences.set(base, count);
      id = `${base}-${count}`;
    }
    occurrences.set(id, 0);
    ids.set(heading, id);
  });
  return ids;
}

/**
 * Points the same-page links and link definitions in nodes injected from
 * `ancestor` at a heading in `anchors` (the ids of the child page's member
 * headings). A member anchor is rewritten from the ancestor's class name or
 * receiver to the child's (e.g. `#viewgetbounds` -> `#imagegetbounds`) when
 * that member is on the child page; any other anchor, such as the constructor,
 * a prose heading or a member the child does not get, links to it on the
 * ancestor's page instead.
 */
function retargetAnchors(
  nodes: Node[],
  ancestor: AncestorDoc,
  child: ClassDoc,
  anchors: Set<string>,
) {
  const renames = [
    [ancestor.className, child.className],
    [ancestor.receiver, child.receiver],
  ]
    .filter(([from, to]) => from && to && from !== to)
    .map(([from, to]) => [from.toLowerCase(), to.toLowerCase()]);
  visitAll(nodes, (node) => {
    if (node.type !== 'link' && node.type !== 'definition') return;
    const link = node as Link | Definition;
    if (!link.url.startsWith('#')) return;
    const id = link.url.slice(1);
    const target = [
      ...renames.map(([from, to]) => replacePrefix(id, from, to)),
      id,
    ].find((candidate) => anchors.has(candidate));
    link.url = target ? `#${target}` : `${pageLink(ancestor)}${link.url}`;
  });
}

/**
 * Links to the page of `ancestor`, a sibling doc, written as a bare file name
 * (`view.md`) as the API docs write sibling links: `github-content-links.ts`
 * rewrites a `./` link on a translated page to a GitHub URL.
 */
function pageLink(ancestor: AncestorDoc): string {
  return path.basename(ancestor.filePath);
}

/**
 * The "_Inherited from [`BaseWindow`](base-window.md#wincontentview)_" note
 * under an injected member, linking to the member's heading on the page of
 * the ancestor that declares it. On the HTML page the emphasis renders as a
 * pill (Infima's `badge`, styled by `.api-inherited-from__badge` in
 * `src/css/theme/details.css`) rather than as italic prose. Markdown
 * serialization ignores `data`, so the published `index.md` copies keep the
 * plain emphasis form.
 */
function inheritedFromNote(ancestor: AncestorDoc, member: Member): Paragraph {
  return {
    type: 'paragraph',
    data: { hProperties: { className: [INHERITED_FROM_CLASS] } },
    children: [
      {
        type: 'emphasis',
        data: {
          hName: 'span',
          hProperties: {
            className: [
              'badge',
              'badge--secondary',
              `${INHERITED_FROM_CLASS}__badge`,
            ],
          },
        },
        children: [
          { type: 'text', value: 'Inherited from ' },
          {
            type: 'link',
            url: member.anchor
              ? `${pageLink(ancestor)}#${member.anchor}`
              : pageLink(ancestor),
            children: [{ type: 'inlineCode', value: ancestor.className }],
          },
        ],
      },
    ],
  };
}

function isApiHistoryBlock(node: RootContent | undefined): boolean {
  return (
    node?.type === 'code' &&
    node.lang?.toLowerCase() === 'yaml' &&
    node.meta?.toLowerCase() === 'history'
  );
}

/**
 * Builds the nodes to inject for one inherited member: its heading (with the
 * receiver or class name rewritten for the child), an optional API history
 * block, the "Inherited from" note, and the rest of the member body.
 */
function buildInjectedMember(
  member: Member,
  section: SectionName,
  ancestor: AncestorDoc,
  child: ClassDoc,
): RootContent[] {
  const heading = cloneNode(member.heading);
  // The id is the ancestor's: the injected heading gets its own from its text
  removeHeadingId(heading);
  const body = member.body.map((node) => cloneNode(node));

  // Statics are prefixed with the class name, instance members with the receiver
  const isStatic = section.startsWith('Static');
  const from = isStatic ? ancestor.className : ancestor.receiver;
  const to = isStatic ? child.className : child.receiver;
  const [first] = heading.children;
  if (from && to && from !== to && first?.type === 'inlineCode') {
    first.value = replacePrefix(first.value, `${from}.`, `${to}.`);
  }

  heading.data = {
    ...heading.data,
    hProperties: {
      ...(heading.data?.hProperties as Record<string, unknown> | undefined),
      className: [INHERITED_MEMBER_CLASS],
    },
  } as Heading['data'];

  // Keep the API history block directly after the heading, then the note
  const noteIndex = isApiHistoryBlock(body[0]) ? 1 : 0;
  body.splice(noteIndex, 0, inheritedFromNote(ancestor, member));

  return [heading, ...body];
}

/**
 * Appends `nodes` to the end of the `section` of the class starting at
 * `classInfo.headingIndex`, creating the section heading if needed.
 */
function insertIntoSection(
  tree: Root,
  classInfo: ClassInfo,
  section: SectionName,
  nodes: RootContent[],
) {
  const classEnd = findNextHeading(tree, classInfo.headingIndex + 1, 2);
  const existing = new Map<SectionName, number>();
  for (let i = classInfo.headingIndex + 1; i < classEnd; i++) {
    const node = tree.children[i];
    if (isHeading(node) && node.depth === 3) {
      const text = headingText(node);
      if (isSectionName(text) && !existing.has(text)) existing.set(text, i);
    }
  }

  // Trailing reference-style link definitions belong after the injected nodes
  const beforeDefinitions = (index: number) => {
    while (
      index > classInfo.headingIndex + 1 &&
      tree.children[index - 1].type === 'definition'
    ) {
      index--;
    }
    return index;
  };

  if (existing.has(section)) {
    const end = findNextHeading(tree, existing.get(section) + 1, 3);
    tree.children.splice(beforeDefinitions(end), 0, ...nodes);
    return;
  }

  // Create the section, placed before the first existing section that
  // follows it in canonical order, or else at the end of the class.
  const rank = SECTIONS.indexOf(section);
  let insertAt = classEnd;
  for (const [name, index] of existing) {
    if (SECTIONS.indexOf(name) > rank && index < insertAt) insertAt = index;
  }
  if (insertAt === classEnd) insertAt = beforeDefinitions(insertAt);

  const heading: Heading = {
    type: 'heading',
    depth: 3,
    children: [{ type: 'text', value: section }],
  };
  tree.children.splice(insertAt, 0, heading, ...nodes);
}

function transformer(tree: Root, file: VFile) {
  if (!isApiDoc(file.path)) return;

  const info = findClassInfo(tree);
  if (!info?.parentName) return;

  const ancestors = collectAncestors(
    path.dirname(file.path),
    info.className,
    info.parentName,
  );
  if (ancestors.length === 0) return;

  const child = readClassDoc(tree, info);
  // Only inject when every class in the chain uses the known section and
  // member heading forms; otherwise skip the page entirely rather than inject
  // part of the members.
  if ([child, ...ancestors].some((doc) => doc.unknownHeadings.length > 0)) {
    return;
  }

  const declared = new Map<SectionName, Set<string>>(
    SECTIONS.map((section) => [
      section,
      new Set(child.sections.get(section)?.map(({ key }) => key)),
    ]),
  );
  const references = new Set<string>();
  const injected: { ancestor: AncestorDoc; nodes: RootContent[] }[] = [];

  for (const ancestor of ancestors) {
    for (const section of SECTIONS) {
      const declaredKeys = declared.get(section);
      const members = (ancestor.sections.get(section) ?? []).filter(
        ({ key }) => !declaredKeys.has(key),
      );
      if (members.length === 0) continue;

      for (const { key } of members) declaredKeys.add(key);
      const nodes = members.flatMap((member) =>
        buildInjectedMember(member, section, ancestor, child),
      );
      collectReferences(nodes, references);
      insertIntoSection(tree, info, section, nodes);
      injected.push({ ancestor, nodes });
    }

    // Carry over the reference-style link definitions the injected bodies use
    for (const identifier of references) {
      const definition = ancestor.definitions.get(identifier);
      if (definition && !child.definitions.has(identifier)) {
        const clone = cloneNode(definition);
        child.definitions.set(identifier, clone);
        tree.children.push(clone);
        injected.push({ ancestor, nodes: [clone] });
      }
    }
  }

  // Only now is every member on the page, so same-page links can be checked
  const anchors = new Set(
    [
      ...[...child.sections.values()].flat().map(({ heading }) => heading),
      ...injected.flatMap(({ nodes }) => nodes.filter(isHeading)),
    ].map(slug),
  );
  for (const { ancestor, nodes } of injected) {
    retargetAnchors(nodes, ancestor, child, anchors);
  }
}
