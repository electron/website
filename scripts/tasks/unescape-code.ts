import fs from 'node:fs/promises';
import path from 'node:path';

import { fromMarkdown } from 'mdast-util-from-markdown';
import { visit } from 'unist-util-visit';

/**
 * Returns the raw source of every inline code span and code block.
 */
const codeSources = (markdown: string) => {
  const sources: { start: number; end: number }[] = [];
  // Like MDX, don't recognize indented code: there it's text, where `\<` is
  // a real escape
  const tree = fromMarkdown(markdown, {
    extensions: [{ disable: { null: ['codeIndented'] } }],
  });
  visit(tree, ['inlineCode', 'code'], (node) => {
    const start = node.position?.start.offset;
    const end = node.position?.end.offset;
    if (start !== undefined && end !== undefined) {
      sources.push({ start, end });
    }
  });
  return sources;
};

/**
 * Crowdin's MDX exporter escapes `<` as `\<` everywhere, including inside
 * code, where backslashes aren't escapes and show up on the page
 * (`Promise\<void>`). Removes those backslashes from code, except in code
 * that has them in the English source too.
 */
export const unescapeCode = (translated: string, english = '') => {
  const keep = new Set(
    codeSources(english)
      .map(({ start, end }) => english.slice(start, end))
      .filter((code) => code.includes('\\<')),
  );

  let result = translated;
  for (const { start, end } of codeSources(translated).reverse()) {
    const code = result.slice(start, end);
    if (!code.includes('\\<') || keep.has(code)) continue;
    result =
      result.slice(0, start) + code.replaceAll('\\<', '<') + result.slice(end);
  }
  return result;
};

/**
 * Runs `unescapeCode` on every Markdown file in `translatedRoot`, comparing
 * with the file at the same path in `englishRoot`.
 */
export const unescapeCodeInFolder = async (
  translatedRoot: string,
  englishRoot: string,
) => {
  let updated = 0;
  for await (const file of fs.glob('**/*.md', { cwd: translatedRoot })) {
    const translatedPath = path.join(translatedRoot, file);
    const content = await fs.readFile(translatedPath, 'utf-8');
    if (!content.includes('\\<')) continue;

    const english = await fs
      .readFile(path.join(englishRoot, file), 'utf-8')
      .catch(() => '');
    const newContent = unescapeCode(content, english);
    if (newContent !== content) {
      await fs.writeFile(translatedPath, newContent, 'utf-8');
      updated++;
    }
  }
  return updated;
};
