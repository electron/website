import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';

import { unescapeCode, unescapeCodeInFolder } from './unescape-code.ts';

const md = (...lines: string[]) => lines.join('\n') + '\n';

describe('unescapeCode', () => {
  it('removes escapes Crowdin adds inside inline code', () => {
    assert.equal(
      unescapeCode(md('Retourne `Promise\\<void>` - résout.')),
      md('Retourne `Promise<void>` - résout.'),
    );
    assert.equal(
      unescapeCode(
        md('typically of the form `\\<TEAM_ID>.\\<BUNDLE_ID>.webauthn`.'),
      ),
      md('typically of the form `<TEAM_ID>.<BUNDLE_ID>.webauthn`.'),
    );
    assert.equal(
      unescapeCode(md('`\\<`, `>`, `:`, `"`, `\\`, `/`')),
      md('`<`, `>`, `:`, `"`, `\\`, `/`'),
    );
  });

  it('removes escapes inside code blocks', () => {
    assert.equal(
      unescapeCode(
        md('```html', '\\<webview src="https://example.com">', '```'),
      ),
      md('```html', '<webview src="https://example.com">', '```'),
    );
  });

  it('keeps escapes outside code', () => {
    const text = md(
      '* `responseHeaders` Record\\<string, string | string[]> (optional)',
    );
    assert.equal(unescapeCode(text), text);
  });

  it('keeps escapes in indented text, which MDX reads as prose', () => {
    const text = md('* Item', '', '      Record\\<string, string> (optional)');
    assert.equal(unescapeCode(text), text);
  });

  it('keeps escapes the English source has in the same code', () => {
    const english = md('Use `a\\<b` to match.');
    assert.equal(
      unescapeCode(md('Utilisez `a\\<b` et `Promise\\<void>`.'), english),
      md('Utilisez `a\\<b` et `Promise<void>`.'),
    );
  });
});

describe('unescapeCodeInFolder', () => {
  it('fixes translated files and counts them', async () => {
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'unescape-code-'));
    const translated = path.join(root, 'fr');
    const english = path.join(root, 'en');
    await fs.mkdir(path.join(translated, 'api'), { recursive: true });
    await fs.mkdir(path.join(english, 'api'), { recursive: true });
    await fs.writeFile(
      path.join(translated, 'api', 'dock.md'),
      md('Retourne `Promise\\<void>`.'),
    );
    await fs.writeFile(
      path.join(english, 'api', 'dock.md'),
      md('Returns `Promise<void>`.'),
    );
    await fs.writeFile(path.join(translated, 'other.md'), md('No code.'));

    assert.equal(await unescapeCodeInFolder(translated, english), 1);
    assert.equal(
      await fs.readFile(path.join(translated, 'api', 'dock.md'), 'utf-8'),
      md('Retourne `Promise<void>`.'),
    );
    await fs.rm(root, { recursive: true });
  });
});
