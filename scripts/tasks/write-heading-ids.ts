import fs from 'node:fs/promises';
import path from 'node:path';

import { writeMarkdownHeadingId } from '@docusaurus/utils';

/**
 * Writes the ID of each heading into the Markdown as an explicit
 * `{/* #id *\/}` comment, like `docusaurus write-heading-ids --syntax
 * mdx-comment`. Crowdin then carries the English IDs over to the translated
 * headings, so links such as `app.md#event-ready` keep working on translated
 * pages.
 *
 * The IDs match the ones Docusaurus generates thanks to our
 * `@docusaurus/utils` patch: the stock command slugs the raw Markdown, so it
 * would turn e.g. `#appdock-macos` into `#appdock-_macos_`.
 * @param root
 * @returns how many files were updated
 */
export const writeHeadingIds = async (root: string) => {
  let updated = 0;

  for await (const file of fs.glob('**/*.md', { cwd: root })) {
    if (file.split(path.sep).includes('fiddles')) continue;

    const fullPath = path.join(root, file);
    const content = await fs.readFile(fullPath, 'utf-8');
    const newContent = writeMarkdownHeadingId(content, {
      syntax: 'mdx-comment',
    });

    if (newContent !== content) {
      await fs.writeFile(fullPath, newContent, 'utf-8');
      updated++;
    }
  }

  return updated;
};
