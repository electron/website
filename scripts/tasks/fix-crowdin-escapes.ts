import fs from 'node:fs/promises';
import path from 'node:path';

import { fromMarkdown } from 'mdast-util-from-markdown';
import { visit } from 'unist-util-visit';

/**
 * The explicit ID `yarn i18n:upload` writes at the end of every heading,
 * e.g. `{/* #node_options *\/}`.
 */
const HEADING_ID = /\{\/\*\s*#(\S+?)\s*\*\/\}\s*$/;

/** A backslash before ASCII punctuation, which Markdown reads as an escape. */
const ESCAPE = /\\([!-/:-@[-`{-~])/g;

interface Replacement {
  start: number;
  end: number;
  text: string;
}

/**
 * Crowdin's MDX exporter escapes Markdown characters in two places where the
 * backslashes aren't read as escapes and end up in the page:
 *
 * - Explicit heading IDs, which Docusaurus reads verbatim from the comment, so
 *   `{/* #node\_options *\/}` gets the ID `node\_options` and anchors to
 *   `#node_options` miss.
 * - Link destinations in angle brackets, which are needed for URLs with
 *   parentheses. `[a](\<https://x.org/A_(b)>)` is no longer one: the escaped
 *   `\<` is a literal `<`, so the link points to the relative URL
 *   `<https://x.org/A_(b)>`.
 *
 * Removes the backslashes from heading IDs and restores the angle brackets of
 * such links. Code is left alone.
 */
export const fixCrowdinEscapes = (markdown: string) => {
  if (!markdown.includes('\\')) return markdown;

  // Like MDX, don't recognize indented code
  const tree = fromMarkdown(markdown, {
    extensions: [{ disable: { null: ['codeIndented'] } }],
  });
  const replacements: Replacement[] = [];

  visit(tree, ['heading', 'link'], (node) => {
    const start = node.position?.start.offset;
    const end = node.position?.end.offset;
    if (start === undefined || end === undefined) return;
    const source = markdown.slice(start, end);

    if (node.type === 'heading') {
      const match = HEADING_ID.exec(source);
      if (!match?.[1].includes('\\')) return;
      const id = match[1].replace(ESCAPE, '$1');
      replacements.push({
        start: start + match.index,
        end,
        text: match[0].replace(match[1], id),
      });
    } else if (node.type === 'link') {
      // The URL with its escapes resolved, e.g. `<https://x.org/A_(b)>`
      const url = /^<([^<>\n]+)>$/.exec(node.url)?.[1];
      if (url === undefined || node.title || !source.endsWith(')')) return;
      // Links can't contain links, so the last `](` starts the destination
      const destination = source.lastIndexOf('](') + 2;
      replacements.push({
        start: start + destination,
        end: end - 1,
        text: `<${url}>`,
      });
    }
  });

  // Replace from the end so the earlier offsets stay valid
  let result = markdown;
  for (const { start, end, text } of replacements.sort(
    (a, b) => b.start - a.start,
  )) {
    result = result.slice(0, start) + text + result.slice(end);
  }
  return result;
};

/**
 * Runs `fixCrowdinEscapes` on every Markdown file in `root` (recursively) and
 * returns the number of files it changed.
 */
export const fixCrowdinEscapesInFolder = async (root: string) => {
  let updated = 0;
  for await (const file of fs.glob('**/*.md', { cwd: root })) {
    const filePath = path.join(root, file);
    const content = await fs.readFile(filePath, 'utf-8');
    const newContent = fixCrowdinEscapes(content);
    if (newContent !== content) {
      await fs.writeFile(filePath, newContent, 'utf-8');
      updated++;
    }
  }
  return updated;
};
