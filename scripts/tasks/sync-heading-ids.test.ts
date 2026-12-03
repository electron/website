import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';

import {
  getHeadings,
  remapLinkFragments,
  syncHeadingIds,
  syncHeadingIdsInFolder,
} from './sync-heading-ids.ts';

const md = (...lines: string[]) => lines.join('\n') + '\n';

describe('getHeadings', () => {
  it('generates the same IDs as Docusaurus, including duplicates', () => {
    const headings = getHeadings(
      md('# app', '', '## Example', '', '## Example', '', "### Event: 'ready'"),
    );
    assert.deepEqual(
      headings.map(({ depth, id }) => [depth, id]),
      [
        [1, 'app'],
        [2, 'example'],
        [2, 'example-1'],
        [3, 'event-ready'],
      ],
    );
  });

  it('reads explicit IDs', () => {
    const [heading] = getHeadings(md('## Hello {#custom-id}'));
    assert.equal(heading.id, 'custom-id');
    assert.equal(heading.explicitId, 'custom-id');
  });

  it('ignores front matter', () => {
    const headings = getHeadings(
      md('---', 'title: app', 'slug: app', '---', '', '## Methods'),
    );
    assert.deepEqual(
      headings.map(({ id }) => id),
      ['methods'],
    );
  });

  it('collects inline code', () => {
    const [heading] = getHeadings(md('### `app.quit()` and `app.exit()`'));
    assert.deepEqual(heading.code, ['app.quit()', 'app.exit()']);
  });

  it('drops the content title when asked to, like the blog plugin', () => {
    const content = md('# Post title', '', '## Intro');
    assert.deepEqual(
      getHeadings(content).map(({ id }) => id),
      ['post-title', 'intro'],
    );
    assert.deepEqual(
      getHeadings(content, { removeContentTitle: true }).map(({ id }) => id),
      ['intro'],
    );
  });
});

describe('syncHeadingIds', () => {
  const english = md(
    '# app',
    '',
    '## Events',
    '',
    "### Event: 'ready'",
    '',
    '## Methods',
    '',
    '### `app.quit()`',
  );

  it('gives translated headings their English IDs', () => {
    const french = md(
      '# app',
      '',
      '## Événements',
      '',
      "### Événement : 'ready'",
      '',
      '## Méthodes',
      '',
      '### `app.quit()`',
    );
    const result = syncHeadingIds(french, english);

    assert.equal(result.skipped, undefined);
    assert.equal(
      result.content,
      md(
        '# app',
        '',
        '## Événements {#events}',
        '',
        "### Événement : 'ready' {#event-ready}",
        '',
        '## Méthodes {#methods}',
        '',
        '### `app.quit()` {#appquit}',
      ),
    );
    assert.equal(result.added, 4);
    assert.equal(result.renamedIds.get('événement--ready'), 'event-ready');
    assert.ok(result.ids.has('event-ready'));
  });

  it('leaves the page title and explicit IDs alone', () => {
    const result = syncHeadingIds(
      md('# Titre', '', '## Déjà {#kept}', '', '## Autre'),
      md('# Title', '', '## Already', '', '## Other'),
    );
    assert.equal(
      result.content,
      md('# Titre', '', '## Déjà {#kept}', '', '## Autre {#other}'),
    );
  });

  it('matches duplicate English headings by position', () => {
    const result = syncHeadingIds(
      md('## Exemple', '', '## Exemple'),
      md('## Example', '', '## Example'),
    );
    assert.equal(
      result.content,
      md('## Exemple {#example}', '', '## Exemple {#example-1}'),
    );
  });

  it('is idempotent', () => {
    const french = md('## Événements', '', '## Méthodes');
    const englishContent = md('## Events', '', '## Methods');
    const once = syncHeadingIds(french, englishContent).content;
    assert.equal(syncHeadingIds(once, englishContent).content, once);
  });

  it('escapes the ID of headings that do not start their line', () => {
    const result = syncHeadingIds(md('> ## Remarque'), md('> ## Note'));
    assert.equal(result.content, md('> ## Remarque \\{#note}'));
  });

  it('skips files with a different number of headings', () => {
    const french = md('## Un', '', '## Deux', '', '## Trois');
    const result = syncHeadingIds(french, md('## One', '', '## Two'));
    assert.match(result.skipped!, /3 heading\(s\) instead of 2/);
    assert.equal(result.content, french);
    assert.equal(result.added, 0);
  });

  it('skips files with different heading levels', () => {
    const french = md('## Un', '', '### Deux');
    const result = syncHeadingIds(french, md('## One', '', '## Two'));
    assert.ok(result.skipped);
    assert.equal(result.content, french);
  });

  it('allows a lone heading with translated inline code', () => {
    const result = syncHeadingIds(
      md('## `cookies.set(détails)`', '', '## `cookies.get(filter)`'),
      md('## `cookies.set(details)`', '', '## `cookies.get(filter)`'),
    );
    assert.equal(result.skipped, undefined);
    assert.equal(result.codeMismatches, 1);
    assert.match(
      result.content,
      /^## `cookies\.set\(détails\)` \{#cookiessetdetails\}$/m,
    );
  });

  it('allows inline code in a different order', () => {
    const result = syncHeadingIds(md('## `b` puis `a`'), md('## `a` then `b`'));
    assert.equal(result.skipped, undefined);
    assert.equal(result.codeMismatches, 0);
  });

  it('skips files where consecutive headings have different inline code', () => {
    // A heading was dropped and another added, so every heading in between is
    // paired with the wrong English one
    const french = md('## `b()`', '', '## `c()`', '', '## `x()`');
    const result = syncHeadingIds(
      french,
      md('## `a()`', '', '## `b()`', '', '## `c()`'),
    );
    assert.match(result.skipped!, /consecutive headings/);
    assert.equal(result.content, french);
  });

  it('skips files with headings it cannot safely append an ID to', () => {
    const french = md('Titre', '-----');
    const result = syncHeadingIds(french, md('Title', '-----'));
    assert.match(result.skipped!, /not a single-line ATX heading/);
    assert.equal(result.content, french);
  });

  it('ignores the blog content title when asked to', () => {
    const result = syncHeadingIds(
      md('# Titre du billet', '', '## Introduction'),
      md('# Post title', '', '## Intro'),
      { removeContentTitle: true },
    );
    assert.equal(
      result.content,
      md('# Titre du billet', '', '## Introduction {#intro}'),
    );
  });
});

describe('remapLinkFragments', () => {
  const target = {
    ids: new Set(['event-ready']),
    renamedIds: new Map([['événement--ready', 'event-ready']]),
  };

  it('points links to translated IDs to the English ones', () => {
    const { content, remapped } = remapLinkFragments(
      md(
        'Voir [ready](#événement--ready), [encodé](#%C3%A9v%C3%A9nement--ready) et [déf][d].',
        '',
        '[d]: #événement--ready',
      ),
      (linkPath) => (linkPath === '' ? target : undefined),
    );
    assert.equal(remapped, 3);
    assert.equal(
      content,
      md(
        'Voir [ready](#event-ready), [encodé](#event-ready) et [déf][d].',
        '',
        '[d]: #event-ready',
      ),
    );
  });

  it('leaves working and unknown links alone', () => {
    const content = md(
      '[ok](#event-ready) [inconnu](#autre) [ailleurs](other.md#événement--ready)',
    );
    const result = remapLinkFragments(content, (linkPath) =>
      linkPath === '' ? target : undefined,
    );
    assert.equal(result.remapped, 0);
    assert.equal(result.content, content);
  });
});

describe('syncHeadingIdsInFolder', () => {
  let tmp: string;

  beforeEach(async () => {
    tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'sync-heading-ids-'));
  });

  afterEach(async () => {
    await fs.rm(tmp, { recursive: true, force: true });
  });

  const write = async (file: string, content: string) => {
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, content, 'utf-8');
  };

  it('updates translated files and links between them', async () => {
    const english = path.join(tmp, 'en');
    const french = path.join(tmp, 'fr');
    await write(path.join(english, 'api', 'app.md'), md("## Event: 'ready'"));
    await write(
      path.join(english, 'tutorial', 'intro.md'),
      md('## Getting started'),
    );
    await write(
      path.join(french, 'api', 'app.md'),
      md("## Événement : 'ready'"),
    );
    await write(
      path.join(french, 'tutorial', 'intro.md'),
      md(
        '## Bien démarrer',
        '',
        'Voir [ready](../api/app.md#événement--ready).',
      ),
    );
    // No English counterpart: left as is
    await write(path.join(french, 'extra.md'), md('## Seulement en français'));

    const result = await syncHeadingIdsInFolder(french, english);

    assert.deepEqual(result, {
      files: 2,
      added: 2,
      codeMismatches: 0,
      remappedLinks: 1,
      skipped: [],
    });
    assert.equal(
      await fs.readFile(path.join(french, 'api', 'app.md'), 'utf-8'),
      md("## Événement : 'ready' {#event-ready}"),
    );
    assert.equal(
      await fs.readFile(path.join(french, 'tutorial', 'intro.md'), 'utf-8'),
      md(
        '## Bien démarrer {#getting-started}',
        '',
        'Voir [ready](../api/app.md#event-ready).',
      ),
    );
    assert.equal(
      await fs.readFile(path.join(french, 'extra.md'), 'utf-8'),
      md('## Seulement en français'),
    );
  });

  it('reports skipped files and leaves them untouched', async () => {
    const english = path.join(tmp, 'en');
    const french = path.join(tmp, 'fr');
    await write(path.join(english, 'faq.md'), md('## One'));
    await write(path.join(french, 'faq.md'), md('## Un', '', '## Deux'));

    const result = await syncHeadingIdsInFolder(french, english);

    assert.equal(result.files, 0);
    assert.equal(result.skipped.length, 1);
    assert.equal(
      await fs.readFile(path.join(french, 'faq.md'), 'utf-8'),
      md('## Un', '', '## Deux'),
    );
  });
});
