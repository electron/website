import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { htmlCommentsToMdx, newLineOnDetails } from './md-fixers.ts';

const md = (...lines: string[]) => lines.join('\n') + '\n';

describe('htmlCommentsToMdx', () => {
  it('converts single-line comments', () => {
    assert.equal(
      htmlCommentsToMdx(md('# Title', '', '<!-- Links -->', '', '[a]: b')),
      md('# Title', '', '{/* Links */}', '', '[a]: b'),
    );
  });

  it('converts multi-line comments', () => {
    assert.equal(
      htmlCommentsToMdx(
        md('<!--', '```YAML history', 'added:', '  - pr-url: x', '```', '-->'),
      ),
      md('{/*', '```YAML history', 'added:', '  - pr-url: x', '```', '*/}'),
    );
    assert.equal(
      htmlCommentsToMdx(md('<!-- Note: this', 'continues here. -->')),
      md('{/* Note: this', 'continues here. */}'),
    );
  });

  it('converts inline comments and comments in blockquotes and lists', () => {
    assert.equal(
      htmlCommentsToMdx(md('Some <!-- inline --> text <!--more-->')),
      md('Some {/* inline */} text {/*more*/}'),
    );
    assert.equal(
      htmlCommentsToMdx(md('> <!-- a', '> b -->', '> Text')),
      md('> {/* a', '> b */}', '> Text'),
    );
    assert.equal(
      htmlCommentsToMdx(md('* Item', '', '  <!-- a -->')),
      md('* Item', '', '  {/* a */}'),
    );
  });

  it('converts comments in raw HTML', () => {
    assert.equal(
      htmlCommentsToMdx(md('<div>', '<!-- a -->', '<p>b</p>', '</div>')),
      md('<div>', '{/* a */}', '<p>b</p>', '</div>'),
    );
  });

  it('escapes the end of a JavaScript comment', () => {
    assert.equal(
      htmlCommentsToMdx(md('<!-- a */ b -->')),
      md('{/* a *\\/ b */}'),
    );
  });

  it('leaves comments in code alone', () => {
    const doc = md(
      '```html',
      '<!-- Bad -->',
      '```',
      '',
      '`````markdown',
      '<!--',
      '```YAML history',
      'added: []',
      '```',
      '-->',
      '`````',
      '',
      '~~~',
      '<!-- tilde -->',
      '~~~',
      '',
      '* Item',
      '',
      '  ```html',
      '    <!-- indented -->',
      '  ```',
      '',
      'Use `<!-- comment -->` or ``<!-- `a` -->``.',
    );
    assert.equal(htmlCommentsToMdx(doc), doc);
  });

  it('converts indented comments, as MDX has no indented code', () => {
    assert.equal(
      htmlCommentsToMdx(md('Text', '', '    <!-- a -->')),
      md('Text', '', '    {/* a */}'),
    );
  });

  it('leaves the frontmatter and other text alone', () => {
    const doc = md(
      '---',
      'description: "<!-- not a comment -->"',
      '---',
      '',
      '* `Dark Mode` --> `dark`',
      '\\<!-- escaped -->',
    );
    assert.equal(htmlCommentsToMdx(doc), doc);
  });

  it('is idempotent', () => {
    const doc = md('<!-- a -->', '', 'Text <!-- b */ c -->');
    const fixed = htmlCommentsToMdx(doc);
    assert.equal(htmlCommentsToMdx(fixed), fixed);
  });
});

const fixLines = (lines: string[]) => {
  const openers: string[] = [];
  return lines.map((line) => newLineOnDetails(line, openers)).join('\n');
};

describe('newLineOnDetails', () => {
  it('moves </details> to its own line', () => {
    assert.equal(
      newLineOnDetails('Some content </details>'),
      'Some content\n</details>',
    );
  });

  it('leaves a lone </details> unchanged', () => {
    assert.equal(newLineOnDetails('</details>'), '</details>');
    assert.equal(newLineOnDetails('> </details>'), '> </details>');
    assert.equal(newLineOnDetails('> > </details>'), '> > </details>');
  });

  it('keeps the blockquote prefix on both lines', () => {
    assert.equal(
      newLineOnDetails('> Some content </details>'),
      '> Some content\n> </details>',
    );
    assert.equal(
      newLineOnDetails('  > > Some content </details>'),
      '  > > Some content\n  > > </details>',
    );
  });

  it('closes </details> at its column-0 opener after a list', () => {
    assert.equal(
      fixLines(['<details>', '', '1. Step', '   second line </details>']),
      '<details>\n\n1. Step\n   second line\n</details>',
    );
  });

  it('closes </details> at its opener inside a list item', () => {
    assert.equal(
      fixLines(['* Item', '  <details>', '', '  Some content </details>']),
      '* Item\n  <details>\n\n  Some content\n  </details>',
    );
  });

  it('closes </details> at its opener inside a blockquote', () => {
    assert.equal(
      fixLines(['> <details>', '>', '> Some content </details>']),
      '> <details>\n>\n> Some content\n> </details>',
    );
  });

  it('leaves a lone </details> after an opener unchanged', () => {
    assert.equal(
      fixLines(['  <details>', '  text', '  </details>', '</details>']),
      '  <details>\n  text\n  </details>\n</details>',
    );
  });

  it('leaves other lines unchanged', () => {
    assert.equal(newLineOnDetails('> Some content'), '> Some content');
    assert.equal(newLineOnDetails('<details>'), '<details>');
  });
});
