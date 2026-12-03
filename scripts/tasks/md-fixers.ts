import fs from 'node:fs/promises';
import path from 'node:path';

const fiddlePathFixRegex = /```fiddle docs\//;

const fiddleTransformer = (line: string) => {
  const hasNewPath = fiddlePathFixRegex.test(line);

  if (hasNewPath) {
    return (
      line
        .replace(fiddlePathFixRegex, '```fiddle docs/latest/')
        // we could have a double transformation if the path is already the good one
        // this happens especially with the i18n content
        .replace('latest/latest', 'latest')
    );
  } else {
    return line;
  }
};

/**
 * Crowdin translations put markdown content right
 * after HTML comments and thus breaking Docusaurus
 * parse engine. We need to add a new EOL after `-->`
 * is found.
 * @param line
 */
const newLineOnHTMLComment = (line: string) => {
  // The `startsWith('*')` part is to prevent messing the document `api/native-theme.md` 😓
  if (line.includes('-->') && !line.endsWith('-->') && !line.startsWith('*')) {
    return line.replace('-->', '-->\n');
  }
  return line;
};

const admonitionTitleRegex =
  /^((?:> ?)*\s*:{3,}(?:secondary|info|success|danger|note|tip|warning|important|caution)) +(\S.*)$/;

/**
 * MDX 2+ doesn't support the legacy `:::note Title` admonition syntax, which
 * Docusaurus only handles while `markdown.mdx1Compat.admonitions` is enabled.
 * Convert it to the directive label syntax (`:::note[Title]`) instead.
 * @param line
 */
const admonitionTitleToLabel = (line: string) => {
  return line.replace(admonitionTitleRegex, '$1[$2]');
};

/**
 * Crowdin needs extra blank lines surrounding the admonition characters so it doesn't
 * break Docusaurus with the translated content.
 * @param line
 */
const newLineOnAdmonition = (line: string) => {
  if (line.trim().startsWith(':::') || line.trim().endsWith(':::')) {
    return `\n${line.trim()}\n`;
  }

  return line;
};

/**
 * MDX requires </details> tag to be on its own line for some reason.
 *
 * The split-off `</details>` takes the prefix (indentation plus any `>`
 * blockquote markers) of the line that opened the matching `<details>`, so it
 * closes in the same container it was opened in. `openers` is the stack of
 * those prefixes and must be shared across the lines of one document.
 * Without a tracked opener, only a blockquote prefix is kept.
 * @param line
 * @param openers
 */
export const newLineOnDetails = (line: string, openers: string[] = []) => {
  const prefix = line.match(/^[ \t]*(?:>[>\s]*)?/)?.[0] ?? '';
  const content = line.slice(prefix.length).trim();

  if (/^<details[\s>]/.test(content)) {
    openers.push(prefix);
  }

  if (!content.endsWith('</details>')) {
    return line;
  }

  const openerPrefix = openers.pop();

  if (content === '</details>' || !content.endsWith(' </details>')) {
    return line;
  }

  const restOfContent = content.split(' </details>')[0];

  if (openerPrefix === undefined) {
    // Keep any blockquote prefix (e.g. `> ` or `> > `) on both lines
    // so the closing tag stays inside the blockquote
    const quotePrefix = line.match(/^\s*>[>\s]*/)?.[0] ?? '';
    const quoteContent = line.slice(quotePrefix.length).trim();
    return `${quotePrefix}${quoteContent.split(' </details>')[0]}\n${quotePrefix}</details>`;
  }

  return `${prefix}${restOfContent}\n${openerPrefix}</details>`;
};

/**
 * MDX requires <img> tags to be closed (e.g. <img/>).
 * This fixer isn't perfect and only works for <img> tags that take up a whole line.
 * @param line
 */
const noUnclosedImageTags = (line: string) => {
  if (line.match(/^(<img[^>]+)(?<!\/)>$/)) {
    return `${line.slice(0, -1)}/>`;
  } else {
    return line;
  }
};

/**
 * Applies any transformation that can be executed line by line on
 * the document to make sure it is ready to be consumed by
 * docusaurus and our md extensions:
 * * Fix types on regular text
 * * Update the fiddle format
 * @param doc
 */
const transform = (doc: string) => {
  const lines = doc.split('\n');
  const newDoc = [];
  const detailsOpeners: string[] = [];
  const transformers = [
    fiddleTransformer,
    newLineOnHTMLComment,
    admonitionTitleToLabel,
    newLineOnAdmonition,
    (line: string) => newLineOnDetails(line, detailsOpeners),
    noUnclosedImageTags,
  ];

  for (const line of lines) {
    const newLine = transformers.reduce((newLine, transformer) => {
      return transformer(newLine);
    }, line);

    newDoc.push(newLine);
  }

  return newDoc.join('\n');
};

/**
 * Removes unnecessary extra blank lines
 * @param content
 */
const fixReturnLines = (content: string) => {
  return content.replace(/\n\n(\n)+/g, '\n\n');
};

/**
 * The current doc's format on `electron/electron` cannot be used
 * directly by docusaurus. This function transform all the md files
 * found in the given `root` (recursively) and makes sure they are
 * ready to consumed by the website.
 * @param root
 * @param version
 */
export const fixContent = async (root: string, version = 'latest') => {
  const files = fs.glob(`${version}/**/*.md`, {
    cwd: root,
  });

  for await (const filePath of files) {
    const fullFilePath = path.join(root, filePath);
    const content = await fs.readFile(fullFilePath, 'utf-8');

    let fixedContent = transform(content);

    // These analyze the document globally instead of line by line,
    // thus why they cannot be part of `transform`
    fixedContent = fixReturnLines(fixedContent);

    await fs.writeFile(path.join(root, filePath), fixedContent, 'utf-8');
  }
};
