import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { DEFAULT_PARSE_FRONT_MATTER } from '@docusaurus/utils';

import {
  addFrontMatter,
  getDescriptionFromContent,
} from './add-frontmatter.ts';

const md = (...lines: string[]) => lines.join('\n') + '\n';

describe('getDescriptionFromContent', () => {
  it('uses the first paragraph after the title', () => {
    assert.equal(
      getDescriptionFromContent(
        md('# Title', '', 'First paragraph.', '', 'Second paragraph.'),
      ),
      'First paragraph.',
    );
  });

  it('uses the summary blockquote of API pages', () => {
    assert.equal(
      getDescriptionFromContent(
        md(
          '# app',
          '',
          "> Control your application's event lifecycle.",
          '',
          'Process: Main',
        ),
      ),
      "Control your application's event lifecycle.",
    );
  });

  it('skips GitHub alerts', () => {
    assert.equal(
      getDescriptionFromContent(
        md(
          '## Class: TouchBar',
          '',
          '> Create TouchBar layouts for native macOS applications',
          '',
          '> [!WARNING]',
          "> Electron's built-in classes cannot be subclassed in user code.",
          '> For more information, see [the FAQ](../faq.md#class-inheritance).',
        ),
      ),
      'Create TouchBar layouts for native macOS applications',
    );
    assert.equal(
      getDescriptionFromContent(
        md('# Title', '', '> [!NOTE]', '> A note.', '', 'The description.'),
      ),
      'The description.',
    );
  });

  it('reduces links, inline code and emphasis to their text', () => {
    assert.equal(
      getDescriptionFromContent(
        md(
          '# Title',
          '',
          'Use [`app.quit()`](app.md#appquit) or [the **FAQ**][faq] for _more_.',
          '',
          '[faq]: ../faq.md',
        ),
      ),
      'Use app.quit() or the FAQ for more.',
    );
  });

  it('joins lines and collapses whitespace', () => {
    assert.equal(
      getDescriptionFromContent(
        md('# Title', '', '> A summary that', '> spans  two lines.'),
      ),
      'A summary that spans two lines.',
    );
  });

  it('keeps words apart across hard line breaks and paragraphs', () => {
    assert.equal(
      getDescriptionFromContent(md('# Title', '', 'line one\\', 'line two')),
      'line one line two',
    );
    assert.equal(
      getDescriptionFromContent(
        md('# Title', '', '> First.', '>', '> Second.'),
      ),
      'First. Second.',
    );
  });

  it('skips headings, lists, code, HTML comments and image-only paragraphs', () => {
    assert.equal(
      getDescriptionFromContent(
        md(
          '# Title',
          '',
          '<!--',
          '```YAML history',
          'deprecated:',
          '  - pr-url: https://github.com/electron/electron/pull/35658',
          '```',
          '-->',
          '',
          '![Screenshot](../images/screenshot.png)',
          '',
          '* A list item',
          '',
          '```js',
          'const x = 1',
          '```',
          '',
          '## Subheading',
          '',
          'The description.',
        ),
      ),
      'The description.',
    );
  });

  it('returns an empty string when there is no paragraph', () => {
    assert.equal(getDescriptionFromContent(md('# Title', '', '* Item')), '');
  });
});

describe('addFrontMatter', () => {
  it('writes descriptions that parse back unchanged', async () => {
    const description = String.raw`Use C:\path\to "quoted" \n text`;
    const content = addFrontMatter(
      md('# Title', '', description.replace(/\\/g, '\\\\')),
      'docs/latest/api/title.md',
    );
    const { frontMatter } = await DEFAULT_PARSE_FRONT_MATTER({
      filePath: 'docs/latest/api/title.md',
      fileContent: content,
    });
    assert.equal(frontMatter.description, description);
    assert.equal(frontMatter.title, 'Title');
  });
});
