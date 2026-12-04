import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';

import {
  getHeadings,
  remapLinkFragments,
  syncHeadingIds,
  syncHeadingIdsInFolders,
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
    for (const heading of [
      '## Hello {#custom-id}',
      '## Hello {/* #custom-id */}',
      '## Hello <!-- #custom-id -->',
    ]) {
      const [{ id, explicitId }] = getHeadings(md(heading));
      assert.equal(id, 'custom-id');
      assert.equal(explicitId, 'custom-id');
    }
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
        '## Événements {/* #events */}',
        '',
        "### Événement : 'ready' {/* #event-ready */}",
        '',
        '## Méthodes {/* #methods */}',
        '',
        '### `app.quit()` {/* #appquit */}',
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
      md('# Titre', '', '## Déjà {#kept}', '', '## Autre {/* #other */}'),
    );
  });

  it('matches duplicate English headings by position', () => {
    const result = syncHeadingIds(
      md('## Exemple', '', '## Exemple'),
      md('## Example', '', '## Example'),
    );
    assert.equal(
      result.content,
      md('## Exemple {/* #example */}', '', '## Exemple {/* #example-1 */}'),
    );
  });

  it('is idempotent', () => {
    const french = md('## Événements', '', '## Méthodes');
    const englishContent = md('## Events', '', '## Methods');
    const once = syncHeadingIds(french, englishContent).content;
    assert.equal(syncHeadingIds(once, englishContent).content, once);
  });

  it('adds IDs to headings that do not start their line', () => {
    const result = syncHeadingIds(md('> ## Remarque'), md('> ## Note'));
    assert.equal(result.content, md('> ## Remarque {/* #note */}'));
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
      /^## `cookies\.set\(détails\)` \{\/\* #cookiessetdetails \*\/\}$/m,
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

  it('gives level-1 section headings their English IDs', () => {
    const result = syncHeadingIds(
      md('# Titre', '', '## Intro', '', '# Autre section'),
      md('# Title', '', '## Intro', '', '# Other section'),
    );
    assert.equal(
      result.content,
      md(
        '# Titre',
        '',
        '## Intro {/* #intro */}',
        '',
        '# Autre section {/* #other-section */}',
      ),
    );
  });

  it('treats a level-1 heading as a section when another heading comes first', () => {
    const result = syncHeadingIds(
      md('## Intro', '', '# Section'),
      md('## Intro', '', '# Part'),
    );
    assert.equal(
      result.content,
      md('## Intro {/* #intro */}', '', '# Section {/* #part */}'),
    );
  });

  it('ignores the blog content title when asked to', () => {
    const result = syncHeadingIds(
      md(
        '# Titre du billet',
        '',
        '## Introduction',
        '',
        '# Ce que cela change',
      ),
      md('# Post title', '', '## Intro', '', '# What this means'),
      { removeContentTitle: true },
    );
    assert.equal(
      result.content,
      md(
        '# Titre du billet',
        '',
        '## Introduction {/* #intro */}',
        '',
        '# Ce que cela change {/* #what-this-means */}',
      ),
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
    const unresolved: string[] = [];
    const result = remapLinkFragments(
      content,
      (linkPath) => (linkPath === '' ? target : undefined),
      (url) => unresolved.push(url),
    );
    assert.equal(result.remapped, 0);
    assert.equal(result.content, content);
    assert.deepEqual(unresolved, ['other.md#événement--ready']);
  });
});

describe('syncHeadingIdsInFolders', () => {
  let tmp: string;
  let english: string;
  let french: string;

  beforeEach(async () => {
    tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'sync-heading-ids-'));
    english = path.join(tmp, 'en');
    french = path.join(tmp, 'fr');
  });

  afterEach(async () => {
    await fs.rm(tmp, { recursive: true, force: true });
  });

  const write = async (file: string, content: string) => {
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, content, 'utf-8');
  };
  const read = (file: string) => fs.readFile(file, 'utf-8');

  it('updates translated files and links between them', async () => {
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
        'Voir [ready](../api/app.md#événement--ready) et [sans .md](../api/app#événement--ready).',
      ),
    );
    // No English counterpart: left as is
    await write(path.join(french, 'extra.md'), md('## Seulement en français'));

    const [result] = await syncHeadingIdsInFolders([
      { root: french, englishRoot: english },
    ]);

    assert.deepEqual(result, {
      root: french,
      files: 2,
      added: 2,
      codeMismatches: 0,
      remappedLinks: 2,
      skipped: [],
    });
    assert.equal(
      await read(path.join(french, 'api', 'app.md')),
      md("## Événement : 'ready' {/* #event-ready */}"),
    );
    assert.equal(
      await read(path.join(french, 'tutorial', 'intro.md')),
      md(
        '## Bien démarrer {/* #getting-started */}',
        '',
        'Voir [ready](../api/app.md#event-ready) et [sans .md](../api/app#event-ready).',
      ),
    );
    assert.equal(
      await read(path.join(french, 'extra.md')),
      md('## Seulement en français'),
    );
  });

  it('resolves links to routes across folders', async () => {
    const docs = {
      en: path.join(english, 'docs'),
      fr: path.join(french, 'docs'),
    };
    const blog = {
      en: path.join(english, 'blog'),
      fr: path.join(french, 'blog'),
    };
    await write(path.join(docs.en, 'api', 'app.md'), md("## Event: 'ready'"));
    await write(
      path.join(docs.fr, 'api', 'app.md'),
      md("## Événement : 'ready'"),
    );
    await write(path.join(blog.en, 'post.md'), md('# Post', '', 'Text'));
    await write(
      path.join(blog.fr, 'post.md'),
      md(
        '# Billet',
        '',
        '[a](/docs/latest/api/app#événement--ready)',
        '[b](/fr/docs/latest/api/app/#événement--ready)',
        '[c](https://www.electronjs.org/docs/latest/api/app#événement--ready)',
        '[d](/docs/latest/api/unknown#événement--ready)',
        '[e](https://example.com/#événement--ready)',
      ),
    );

    const results = await syncHeadingIdsInFolders([
      { root: docs.fr, englishRoot: docs.en, route: '/docs/latest/' },
      {
        root: blog.fr,
        englishRoot: blog.en,
        route: '/blog/',
        options: { removeContentTitle: true },
      },
    ]);

    assert.equal(results[1].remappedLinks, 3);
    assert.equal(
      await read(path.join(blog.fr, 'post.md')),
      md(
        '# Billet',
        '',
        '[a](/docs/latest/api/app#event-ready)',
        '[b](/fr/docs/latest/api/app/#event-ready)',
        '[c](https://www.electronjs.org/docs/latest/api/app#event-ready)',
        '[d](/docs/latest/api/unknown#événement--ready)',
        '[e](https://example.com/#événement--ready)',
      ),
    );
  });

  it('reports skipped files and leaves them untouched', async () => {
    await write(path.join(english, 'faq.md'), md('## One'));
    await write(path.join(french, 'faq.md'), md('## Un', '', '## Deux'));

    const [result] = await syncHeadingIdsInFolders([
      { root: french, englishRoot: english },
    ]);

    assert.equal(result.files, 0);
    assert.equal(result.skipped.length, 1);
    assert.equal(
      await read(path.join(french, 'faq.md')),
      md('## Un', '', '## Deux'),
    );
  });
});
