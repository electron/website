import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { newLineOnDetails } from './md-fixers.ts';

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

  it('keeps list indentation on both lines', () => {
    assert.equal(
      newLineOnDetails('  Some content </details>'),
      '  Some content\n  </details>',
    );
    assert.equal(newLineOnDetails('  </details>'), '  </details>');
  });

  it('leaves other lines unchanged', () => {
    assert.equal(newLineOnDetails('> Some content'), '> Some content');
    assert.equal(newLineOnDetails('<details>'), '<details>');
  });
});
