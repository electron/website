import fs from 'node:fs/promises';
import path from 'node:path';

import { toString } from 'mdast-util-to-string';
import { remark } from 'remark';
import remarkGfm from 'remark-gfm';

import type { BlockContent, DefinitionContent, Nodes } from 'mdast';

/*
  To make `/docs/latest` have content we need to set the
  slug of a particular page to `/latest/`. `START_PAGE` is how we
  indicate the right document.
*/
const START_PAGE = 'tutorial/introduction.md';

/**
 * Collects all documentation files in the repo.
 * @param startPath The absolute path for the docs folder
 * @returns A Map of file paths and their corresponding file contents
 */
const getMarkdownFiles = async (startPath: string) => {
  const filesPaths = fs.glob(path.posix.join(startPath, '**/*.md'));

  const files = new Map();
  for await (const filePath of filesPaths) {
    const content = await fs.readFile(filePath, 'utf-8');
    files.set(filePath, content);
  }

  return files;
};

/**
 * Generates a title using the file name.
 * This should be used as a last resort.
 * @param filepath
 */
const getTitleFromPath = (filepath: string) => {
  const filename = path.basename(filepath);
  const title = filename
    // Other logic here
    .replace(/-/g, ' ');

  return title;
};

// GitHub alerts (`> [!NOTE]`), which are callouts rather than a description
const ALERT_REGEX = /^\[!(?:NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/i;

const isAlert = (node: BlockContent | DefinitionContent) =>
  node.type === 'blockquote' && ALERT_REGEX.test(toString(node).trimStart());

// Paragraphs that are only an image (e.g. a screenshot), whose alt text isn't
// a description
const isImageOnly = (node: BlockContent | DefinitionContent) =>
  node.type === 'paragraph' &&
  node.children.every(
    (child) =>
      child.type === 'image' ||
      child.type === 'imageReference' ||
      (child.type === 'text' && child.value.trim() === ''),
  );

/**
 * Like `toString`, but keeps a space where a hard line break or a paragraph
 * boundary separates words
 * @param node
 */
const toText = (node: Nodes): string => {
  if (node.type === 'break') return ' ';
  if ('children' in node) {
    const separator = node.type === 'blockquote' ? ' ' : '';
    return node.children.map((child) => toText(child)).join(separator);
  }
  return toString(node);
};

/**
 * Returns the first paragraph of the content as plain text (links and inline
 * code reduced to their text), skipping headings, lists, code blocks, images
 * and GitHub alerts. A blockquote counts as a paragraph, as API pages put their
 * summary in one (`> Control your application's event lifecycle.`).
 * @param content
 */
export const getDescriptionFromContent = (content: string) => {
  const tree = remark().use(remarkGfm).parse(content);

  for (const node of tree.children) {
    if (
      (node.type === 'paragraph' || node.type === 'blockquote') &&
      !isAlert(node) &&
      !isImageOnly(node)
    ) {
      const text = toText(node).replace(/\s+/g, ' ').trim();
      if (text.length > 0) {
        return text;
      }
    }
  }

  return '';
};

/**
 *
 * @param content
 * @param filepath
 */
export const addFrontMatter = (content: string, filepath: string) => {
  if (content.startsWith('---')) {
    return content;
  }

  // Some pages (under API mostly) start with ## instead of #
  const titleRegex = /^##?\s(.*)$/im;
  const titleMatches = content.match(titleRegex);
  const title = titleMatches
    ? titleMatches[1].trim()
    : getTitleFromPath(filepath).trim();

  // The description of the files under `api/structures` is not meaningful so we ignore it
  const description = filepath.includes('structures')
    ? ''
    : getDescriptionFromContent(content);
  const defaultSlug = path.basename(filepath, '.md');

  let slug: string;

  if (filepath.endsWith(START_PAGE)) {
    slug = '/latest/';
  } else if (path.dirname(filepath).endsWith(defaultSlug)) {
    // We want paths like `/security/security/` to be `/security/`
    slug = `/${defaultSlug}/`;
  } else {
    slug = defaultSlug;
  }

  const mdWithFrontmatter = `---
title: "${title}"
description: ${JSON.stringify(description)}
slug: ${slug}
hide_title: false
---

${content}`;

  return mdWithFrontmatter;
};

/**
 * Automatically adds a frontmatter to all the markdown
 * files under `startPath` using the first heading as
 * title and paragraph as description.
 * @param startPath
 */
export const addFrontmatterToAllDocs = async (startPath: string) => {
  const files = await getMarkdownFiles(startPath);

  for (const [filepath, content] of files) {
    const newContent = addFrontMatter(content, filepath);

    await fs.writeFile(filepath, newContent, 'utf-8');
  }
};
