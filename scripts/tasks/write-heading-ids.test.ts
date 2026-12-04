import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';

import { writeHeadingIds } from './write-heading-ids.ts';

const md = (...lines: string[]) => lines.join('\n') + '\n';

describe('writeHeadingIds', () => {
  let tmp: string;

  beforeEach(async () => {
    tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'write-heading-ids-'));
  });

  afterEach(async () => {
    await fs.rm(tmp, { recursive: true, force: true });
  });

  it('writes the IDs Docusaurus generates', async () => {
    const file = path.join(tmp, 'api', 'app.md');
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(
      file,
      md(
        '# app',
        '',
        "### Event: 'ready'",
        '',
        // Needs the `@docusaurus/utils` patch: the stock command would write
        // `appdock-_macos_-_readonly_`
        '### `app.dock` _macOS_ _Readonly_',
        '',
        '### [`WebContents`](web-contents.md) **events**',
        '',
        '## Already {/* #kept */}',
        '',
        '```sh',
        '## not a heading',
        '```',
      ),
    );

    assert.equal(await writeHeadingIds(tmp), 1);
    assert.equal(
      await fs.readFile(file, 'utf-8'),
      md(
        '# app',
        '',
        "### Event: 'ready' {/* #event-ready */}",
        '',
        '### `app.dock` _macOS_ _Readonly_ {/* #appdock-macos-readonly */}',
        '',
        '### [`WebContents`](web-contents.md) **events** {/* #webcontents-events */}',
        '',
        '## Already {/* #kept */}',
        '',
        '```sh',
        '## not a heading',
        '```',
      ),
    );

    // Idempotent
    assert.equal(await writeHeadingIds(tmp), 0);
  });

  it('leaves fiddles alone', async () => {
    const file = path.join(tmp, 'fiddles', 'example', 'README.md');
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, md('## Example'));

    assert.equal(await writeHeadingIds(tmp), 0);
    assert.equal(await fs.readFile(file, 'utf-8'), md('## Example'));
  });
});
