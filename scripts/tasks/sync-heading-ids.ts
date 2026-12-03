import fs from 'node:fs/promises';
import path from 'node:path';

import { logger } from '@docusaurus/logger';
import { createSlugger, parseMarkdownHeadingId } from '@docusaurus/utils';
import { toString } from 'mdast-util-to-string';
import { remark } from 'remark';
import remarkGfm from 'remark-gfm';
import { visit } from 'unist-util-visit';

import type { Heading, Root } from 'mdast';

interface HeadingInfo {
  depth: number;
  /** Explicit `{#id}` (or comment) ID written in the source, if any */
  explicitId?: string;
  /** The ID Docusaurus generates for this heading */
  id: string;
  /** Inline code in the heading, which is never translated */
  code: string[];
  /** Where the explicit ID goes, or `undefined` when we can't safely add one */
  insertAt?: number;
  /**
   * Whether the heading doesn't start its line (e.g. it is in a blockquote),
   * in which case Docusaurus doesn't escape its `{#id}` for MDX
   */
  indented: boolean;
  /**
   * Whether this is the page title, which Docusaurus builds from the raw
   * heading text (only kept when `removeContentTitle` is off)
   */
  isContentTitle: boolean;
  line: number;
}

export interface SyncHeadingIdsOptions {
  /**
   * Whether Docusaurus drops the leading `#` title before generating heading
   * IDs, which is what the blog plugin does (`removeContentTitle`). Docs keep
   * it, so it takes up a slug.
   */
  removeContentTitle?: boolean;
}

export interface SyncHeadingIdsFileResult {
  content: string;
  /** How many headings were given an explicit English ID */
  added: number;
  /**
   * How many headings were paired despite having different inline code than
   * their English counterpart (e.g. a translated parameter name)
   */
  codeMismatches: number;
  /** Why the file was left untouched, if it was */
  skipped?: string;
  /** The heading IDs of the document once processed */
  ids: Set<string>;
  /** The IDs that were replaced, mapped to the English IDs replacing them */
  renamedIds: Map<string, string>;
}

const FRONTMATTER_REGEX = /^---\r?\n[\s\S]*?\r?\n---\r?\n/;

/**
 * Front matter would otherwise be parsed as a thematic break plus a setext
 * heading. Blank it out instead of removing it so offsets stay the same.
 * @param content
 */
const blankFrontmatter = (content: string) =>
  content.replace(FRONTMATTER_REGEX, (match) => match.replace(/[^\n]/g, ' '));

const parse = (content: string) =>
  remark().use(remarkGfm).parse(blankFrontmatter(content)) as Root;

/**
 * Same extraction as `@docusaurus/mdx-loader`'s `headings` remark plugin:
 * classic `{#id}`, or a trailing `<!-- #id -->` or `{/* #id *\/}` comment.
 * @param heading
 * @param text
 */
const getExplicitId = (heading: Heading, text: string) => {
  const lastChild = heading.children.at(-1);
  if (lastChild?.type === 'html') {
    const comment = /^<!--([\s\S]*)-->$/.exec(lastChild.value)?.[1];
    const firstPart = comment?.trim().split(' ')[0];
    if (firstPart?.startsWith('#') && firstPart.length > 1) {
      return firstPart.slice(1);
    }
  }

  return (
    parseMarkdownHeadingId(text, 'mdx-comment').id ??
    parseMarkdownHeadingId(text, 'classic').id
  );
};

/**
 * Lists the headings of a document along with the IDs Docusaurus would give
 * them, reproducing `@docusaurus/mdx-loader`'s `headings` remark plugin.
 * @param content
 * @param options
 */
export const getHeadings = (
  content: string,
  { removeContentTitle = false }: SyncHeadingIdsOptions = {},
): HeadingInfo[] => {
  const tree = parse(content);

  // The `contentTitle` plugin runs before `headings`: the page title is the
  // first heading if it is a `#` one that comes before any thematic break.
  // The blog plugin removes it, so it doesn't take up a slug there.
  let contentTitle: Heading | undefined;
  visit(tree, ['heading', 'thematicBreak'], (node) => {
    if (node.type === 'heading' && node.depth === 1) {
      contentTitle = node;
    }
    return false; // EXIT
  });

  const slugger = createSlugger();
  const headings: HeadingInfo[] = [];

  visit(tree, 'heading', (heading) => {
    if (heading === contentTitle && removeContentTitle) return;

    const textNodes = heading.children.filter(({ type }) => type !== 'html');
    const text = toString(textNodes.length > 0 ? textNodes : heading);
    const explicitId = getExplicitId(heading, text);
    const id = explicitId ?? slugger.slug(text);

    const code: string[] = [];
    visit(heading, 'inlineCode', (node) => {
      code.push(node.value);
    });

    const { start, end } = heading.position!;
    const raw = content.slice(start.offset!, end.offset!);
    // Only ATX headings without a closing sequence (`## Foo ##`) can simply
    // have the ID appended
    const insertAt =
      raw.startsWith('#') && !raw.includes('\n') && !/\s#+\s*$/.test(raw)
        ? end.offset!
        : undefined;

    headings.push({
      depth: heading.depth,
      explicitId,
      id,
      code,
      insertAt,
      indented: start.column !== 1,
      isContentTitle: heading === contentTitle,
      line: start.line,
    });
  });

  return headings;
};

const describe = (heading: HeadingInfo) =>
  `${'#'.repeat(heading.depth)} (line ${heading.line})`;

/**
 * Translations can reorder the inline code of a heading along with the words
 * around it, so compare it regardless of order.
 * @param a
 * @param b
 */
const sameCode = (a: string[], b: string[]) => {
  const sortedB = [...b].sort();
  return (
    a.length === b.length &&
    [...a].sort().every((code, index) => code === sortedB[index])
  );
};

/**
 * Gives the headings of a translated document the IDs of their English
 * counterparts, so links like `app.md#event-ready` keep working when the
 * heading itself is translated.
 *
 * The headings are paired by order, and only when the two documents have the
 * exact same heading structure (count and levels) and their inline code, which
 * is not meant to be translated, doesn't suggest that headings were added or
 * removed: a wrong ID is worse than a translated one, so anything else leaves
 * the file untouched.
 * @param content The translated document
 * @param englishContent The English document it was translated from
 * @param options
 */
export const syncHeadingIds = (
  content: string,
  englishContent: string,
  options: SyncHeadingIdsOptions = {},
): SyncHeadingIdsFileResult => {
  const headings = getHeadings(content, options);
  const englishHeadings = getHeadings(englishContent, options);

  const skip = (skipped: string): SyncHeadingIdsFileResult => ({
    content,
    added: 0,
    codeMismatches: 0,
    skipped,
    ids: new Set(headings.map(({ id }) => id)),
    renamedIds: new Map(),
  });

  if (headings.length !== englishHeadings.length) {
    return skip(
      `${headings.length} heading(s) instead of ${englishHeadings.length} in English`,
    );
  }

  let previousCodeMismatch: HeadingInfo | undefined;
  let codeMismatches = 0;

  for (const [index, heading] of headings.entries()) {
    const englishHeading = englishHeadings[index];

    if (heading.depth !== englishHeading.depth) {
      return skip(
        `heading ${describe(heading)} is ${describe(englishHeading)} in English`,
      );
    }

    // Headings without inline code on either side tell us nothing either way
    if (heading.code.length === 0 && englishHeading.code.length === 0) {
      continue;
    }

    if (sameCode(heading.code, englishHeading.code)) {
      previousCodeMismatch = undefined;
      continue;
    }

    // Translators sometimes translate parameter names or fix typos in inline
    // code, so a lone mismatch is still the same heading. But when headings
    // were added or removed, every heading after that point is paired with
    // the wrong English one, which shows up as consecutive mismatches.
    if (previousCodeMismatch) {
      return skip(
        `consecutive headings ${describe(previousCodeMismatch)} and ${describe(heading)} have different inline code than in English, so headings were likely added or removed`,
      );
    }
    previousCodeMismatch = heading;
    codeMismatches++;
  }

  const insertions: { offset: number; text: string }[] = [];
  const ids = new Set<string>();
  const renamedIds = new Map<string, string>();

  for (const [index, heading] of headings.entries()) {
    const englishId = englishHeadings[index].id;

    // The page title doesn't get linked to, and Docusaurus would show the ID
    // in its text. Already explicit IDs are left as is.
    if (heading.isContentTitle || heading.explicitId !== undefined) {
      ids.add(heading.id);
      continue;
    }

    if (heading.insertAt === undefined) {
      return skip(
        `heading ${describe(heading)} is not a single-line ATX heading`,
      );
    }

    // Docusaurus only escapes `{#id}` for MDX on lines starting with `#`, so
    // escape it ourselves for headings in e.g. a blockquote
    const prefix = heading.indented ? '\\{' : '{';
    insertions.push({
      offset: heading.insertAt,
      text: ` ${prefix}#${englishId}}`,
    });
    ids.add(englishId);
    if (heading.id !== englishId) {
      renamedIds.set(heading.id, englishId);
    }
  }

  let newContent = content;
  for (const { offset, text } of insertions.reverse()) {
    newContent = newContent.slice(0, offset) + text + newContent.slice(offset);
  }

  return {
    content: newContent,
    added: insertions.length,
    codeMismatches,
    ids,
    renamedIds,
  };
};

const safeDecode = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

type TargetIds = Pick<SyncHeadingIdsFileResult, 'ids' | 'renamedIds'>;

/**
 * Some translations link to the translated ID of a heading (e.g. a table of
 * contents written against the translated headings), which
 * {@link syncHeadingIds} replaces with the English one. Point those links to
 * the English ID too.
 * @param content The translated document
 * @param getTargetIds Gets the result of {@link syncHeadingIds} for the
 * document a link points to (the empty string being the document itself)
 * @param onUnresolved Called for links whose target document is unknown
 */
export const remapLinkFragments = (
  content: string,
  getTargetIds: (linkPath: string) => TargetIds | undefined,
  onUnresolved?: (url: string, fragment: string) => void,
) => {
  const replacements: { start: number; end: number; id: string }[] = [];

  visit(parse(content), ['link', 'definition'], (node) => {
    if (node.type !== 'link' && node.type !== 'definition') return;

    const hashIndex = node.url.indexOf('#');
    if (hashIndex === -1) return;

    const fragment = safeDecode(node.url.slice(hashIndex + 1));
    const target = getTargetIds(safeDecode(node.url.slice(0, hashIndex)));
    if (!target) {
      onUnresolved?.(node.url, fragment);
      return;
    }
    // Links that work, e.g. to English IDs, are left alone
    if (target.ids.has(fragment)) return;

    const id = target.renamedIds.get(fragment);
    if (id === undefined) return;

    // The URL of the node is normalized, so find the fragment as written in
    // the source: the last one, as the destination comes after the link text
    const { start, end } = node.position!;
    const raw = content.slice(start.offset!, end.offset!);
    const match = [...raw.matchAll(/#([^\s)>"']+)/g)]
      .reverse()
      .find(([, written]) => safeDecode(written) === fragment);
    if (match) {
      const fragmentStart = start.offset! + match.index + 1;
      replacements.push({
        start: fragmentStart,
        end: fragmentStart + match[1].length,
        id,
      });
    }
  });

  let newContent = content;
  for (const { start, end, id } of replacements.reverse()) {
    newContent = newContent.slice(0, start) + id + newContent.slice(end);
  }

  return { content: newContent, remapped: replacements.length };
};

export interface HeadingIdsFolder {
  /** The translated folder, e.g. `i18n/fr/docusaurus-plugin-content-docs/current/latest` */
  root: string;
  /** The matching English folder, e.g. `docs/latest` */
  englishRoot: string;
  /**
   * The URL path the folder is served under, e.g. `/docs/latest/`, so links
   * like `/docs/latest/api/app#event-ready` can be resolved
   */
  route?: string;
  options?: SyncHeadingIdsOptions;
}

export interface HeadingIdsFolderResult {
  root: string;
  files: number;
  added: number;
  codeMismatches: number;
  remappedLinks: number;
  skipped: { filePath: string; reason: string }[];
}

// Links to the site itself, optionally with a locale (e.g. `/fr/docs/...`)
const SITE_URL_REGEX = /^https?:\/\/(?:www\.)?electronjs\.org(?=\/)/i;
const LOCALE_PREFIX_REGEX = /^\/[a-z]{2}(?:-[a-z]{2,4})?(?=\/)/i;
const PROTOCOL_REGEX = /^[a-z][a-z\d+.-]*:/i;

/**
 * Runs {@link syncHeadingIds} on every Markdown file of each folder that has
 * an English counterpart, then {@link remapLinkFragments} on every Markdown
 * file, resolving links across all the folders (relative links, with or
 * without `.md`, and links to their routes). Logs the files it had to skip,
 * and the links to a replaced ID that it couldn't resolve.
 * @param folders
 */
export const syncHeadingIdsInFolders = async (
  folders: HeadingIdsFolder[],
): Promise<HeadingIdsFolderResult[]> => {
  const stats: HeadingIdsFolderResult[] = folders.map(({ root }) => ({
    root,
    files: 0,
    added: 0,
    codeMismatches: 0,
    remappedLinks: 0,
    skipped: [],
  }));

  // Keyed by folder index, then by path relative to the folder with `/`
  // separators like links use
  const originalContents = folders.map(() => new Map<string, string>());
  const results = folders.map(
    () => new Map<string, SyncHeadingIdsFileResult>(),
  );
  // Translated IDs that were replaced anywhere, to report links to them that
  // couldn't be resolved
  const renamedIds = new Set<string>();

  for (const [index, { root, englishRoot, options }] of folders.entries()) {
    for await (const relativePath of fs.glob('**/*.md', { cwd: root })) {
      const filePath = path.join(root, relativePath);
      const key = relativePath.split(path.sep).join('/');
      const content = await fs.readFile(filePath, 'utf-8');
      originalContents[index].set(key, content);

      let englishContent: string;
      try {
        englishContent = await fs.readFile(
          path.join(englishRoot, relativePath),
          'utf-8',
        );
      } catch {
        continue;
      }

      const result = syncHeadingIds(content, englishContent, options);
      results[index].set(key, result);

      if (result.skipped) {
        stats[index].skipped.push({ filePath, reason: result.skipped });
        continue;
      }

      stats[index].files++;
      stats[index].added += result.added;
      stats[index].codeMismatches += result.codeMismatches;
      for (const id of result.renamedIds.keys()) renamedIds.add(id);
    }
  }

  const lookup = (index: number, target: string) => {
    const candidates = target.endsWith('.md')
      ? [target]
      : [`${target}.md`, `${target}/index.md`];
    for (const candidate of candidates) {
      const result = results[index].get(candidate);
      if (result) return result;
    }
    return undefined;
  };

  const resolve = (index: number, key: string, linkPath: string) => {
    if (linkPath === '') return results[index].get(key);

    const url = linkPath.replace(SITE_URL_REGEX, '').replace(/[?].*$/, '');
    if (PROTOCOL_REGEX.test(url)) return undefined;

    if (url.startsWith('/')) {
      for (const candidate of [url, url.replace(LOCALE_PREFIX_REGEX, '')]) {
        for (const [folderIndex, { route }] of folders.entries()) {
          if (route && candidate.startsWith(route)) {
            const target = candidate.slice(route.length).replace(/\/$/, '');
            return lookup(folderIndex, target);
          }
        }
      }
      return undefined;
    }

    // Relative links, with or without `.md`, resolve from the file's folder
    // (pages are served without a trailing slash)
    const target = path.posix
      .join(path.posix.dirname(key), url)
      .replace(/\/$/, '');
    if (target.startsWith('..')) return undefined;
    return lookup(index, target);
  };

  const unresolved: { filePath: string; url: string }[] = [];

  // Links can point to any other file, so only start once all IDs are known
  for (const [index, { root }] of folders.entries()) {
    for (const [key, originalContent] of originalContents[index]) {
      const { content, remapped } = remapLinkFragments(
        results[index].get(key)?.content ?? originalContent,
        (linkPath) => resolve(index, key, linkPath),
        (url, fragment) => {
          if (renamedIds.has(fragment)) {
            unresolved.push({ filePath: path.join(root, key), url });
          }
        },
      );
      stats[index].remappedLinks += remapped;

      if (content !== originalContent) {
        await fs.writeFile(path.join(root, key), content, 'utf-8');
      }
    }
  }

  for (const { skipped } of stats) {
    for (const { filePath, reason } of skipped) {
      logger.warn(
        `Kept translated heading IDs in ${logger.green(filePath)}: ${reason}`,
      );
    }
  }
  for (const { filePath, url } of unresolved) {
    logger.warn(
      `Couldn't point ${logger.green(url)} in ${logger.green(filePath)} to an English heading ID`,
    );
  }

  return stats;
};
