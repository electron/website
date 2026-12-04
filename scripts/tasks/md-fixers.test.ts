import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { newLineOnDetails } from './md-fixers.ts';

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
