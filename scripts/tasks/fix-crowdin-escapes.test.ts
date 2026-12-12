import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';

import {
  fixCrowdinEscapes,
  fixCrowdinEscapesInFolder,
} from './fix-crowdin-escapes.ts';

const md = (...lines: string[]) => lines.join('\n') + '\n';

describe('fixCrowdinEscapes', () => {
  it('removes escapes from explicit heading IDs', () => {
    assert.equal(
      fixCrowdinEscapes(md('### `NODE_OPTIONS` {/* #node\\_options */}')),
      md('### `NODE_OPTIONS` {/* #node_options */}'),
    );
    assert.equal(
      fixCrowdinEscapes(
        md(
          '### `ELECTRON_DEBUG_DRAGGABLE_REGIONS` _Experimental_ {/* #electron\\_debug\\_draggable\\_regions-experimental */}',
        ),
      ),
      md(
        '### `ELECTRON_DEBUG_DRAGGABLE_REGIONS` _Experimental_ {/* #electron_debug_draggable_regions-experimental */}',
      ),
    );
    assert.equal(
      fixCrowdinEscapes(md('> ## Titel {/* #a\\_b */}', '> Text')),
      md('> ## Titel {/* #a_b */}', '> Text'),
    );
  });

  it('only changes the ID of a heading', () => {
    const text = md('## a\\_b {/* #a\\_b */}', '', 'x\\_y {/* #x\\_y */}');
    assert.equal(
      fixCrowdinEscapes(text),
      md('## a\\_b {/* #a_b */}', '', 'x\\_y {/* #x\\_y */}'),
    );
  });

  it('restores links with angle brackets', () => {
    assert.equal(
      fixCrowdinEscapes(
        md(
          'Seiner [Rosetta](\\<https://en.wikipedia.org/wiki/Rosetta_(software)>)-Technologie.',
        ),
      ),
      md(
        'Seiner [Rosetta](<https://en.wikipedia.org/wiki/Rosetta_(software)>)-Technologie.',
      ),
    );
    assert.equal(
      fixCrowdinEscapes(
        md(
          '[a](\\<https://en.wikipedia.org/wiki/Wayland_(protocol)#Wayland_compositors\\>) und [b](\\<https://en.wikipedia.org/wiki/ANGLE_(software)>)',
        ),
      ),
      md(
        '[a](<https://en.wikipedia.org/wiki/Wayland_(protocol)#Wayland_compositors>) und [b](<https://en.wikipedia.org/wiki/ANGLE_(software)>)',
      ),
    );
    assert.equal(
      fixCrowdinEscapes(md('[**a** `b`](\\<https://x.org/A\\_(b)>)')),
      md('[**a** `b`](<https://x.org/A_(b)>)'),
    );
  });

  it('leaves other escapes and links alone', () => {
    const text = md(
      'Record\\<string, string> and [a](https://x.org/A_(b)) and [c](<https://x.org/C_(d)>)',
      '',
      '[e](\\<https://x.org> "title")',
    );
    assert.equal(fixCrowdinEscapes(text), text);
  });

  it('leaves code alone', () => {
    const text = md(
      '```md',
      '## Heading {/* #a\\_b */}',
      '[a](\\<https://x.org/A_(b)>)',
      '```',
      '',
      '`[a](\\<https://x.org/A_(b)>)`',
    );
    assert.equal(fixCrowdinEscapes(text), text);
  });

  it('is idempotent', () => {
    const fixed = fixCrowdinEscapes(
      md('## A {/* #a\\_b */}', '', '[a](\\<https://x.org/A_(b)>)'),
    );
    assert.equal(fixCrowdinEscapes(fixed), fixed);
  });
});

describe('fixCrowdinEscapesInFolder', () => {
  it('fixes files and counts them', async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'crowdin-escapes-'));
    await fs.mkdir(path.join(root, 'api'));
    await fs.writeFile(
      path.join(root, 'api', 'environment-variables.md'),
      md('### `NODE_OPTIONS` {/* #node\\_options */}'),
    );
    await fs.writeFile(path.join(root, 'other.md'), md('No escapes.'));

    assert.equal(await fixCrowdinEscapesInFolder(root), 1);
    assert.equal(
      await fs.readFile(
        path.join(root, 'api', 'environment-variables.md'),
        'utf-8',
      ),
      md('### `NODE_OPTIONS` {/* #node_options */}'),
    );
    await fs.rm(root, { recursive: true });
  });
});
