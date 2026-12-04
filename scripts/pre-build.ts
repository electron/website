/**
 * Takes care of downloading the documentation from the
 * right places, and transform it to make it ready to
 * be used by docusaurus.
 */
import { existsSync } from 'fs';
import fs from 'fs/promises';
import path from 'path';

import { logger } from '@docusaurus/logger';

import { latestElectronVersion } from '../src/util/latest-electron-version.ts';

import { copyLocalDocumentation, download } from './tasks/download-docs.ts';
import { addFrontmatterToAllDocs } from './tasks/add-frontmatter.ts';
import { convertHtmlComments, fixContent } from './tasks/md-fixers.ts';
import { copyNewContent } from './tasks/copy-new-content.ts';
import { preprocessApiHistory } from './tasks/preprocess-api-history.ts';
import { writeHeadingIds } from './tasks/write-heading-ids.ts';

const DOCS_FOLDER = path.join(import.meta.dirname, '..', 'docs', 'latest');

/**
 *
 * @param source The SHA to use to download our documentation.
 * This value should be passed only when targeting the latest stable.
 */
const start = async (source: string): Promise<void> => {
  logger.info(`Running ${logger.green('electronjs.org')} pre-build scripts...`);
  logger.info(`Deleting previous content at ${logger.green(DOCS_FOLDER)}`);
  await fs.rm(DOCS_FOLDER, { recursive: true, force: true });

  const localElectron =
    source && (source.includes('/') || source.includes('\\'));

  if (!localElectron) {
    const version = await latestElectronVersion();
    const stableBranch = version.replace(/\.\d+\.\d+/, '-x-y');
    logger.info(
      `Fetching ${logger.green(
        `electron`,
      )} information from npm: \n\t Latest version: ${logger.green(
        version,
      )} \n\t Stable branch: ${logger.green(stableBranch)}`,
    );

    const target = source || stableBranch;

    logger.info(`Downloading docs from ${logger.green(target)}`);
    await download({
      target,
      org: process.env.ORG || 'electron',
      repository: 'electron',
      destination: DOCS_FOLDER,
      downloadMatch: '/docs/',
    });
    await fs.writeFile(path.join(DOCS_FOLDER, '.sha'), target);
  } else if (existsSync(source)) {
    logger.info(
      `Copying local docs from ${logger.green(path.resolve(logger.green(source)))}`,
    );
    await copyLocalDocumentation({
      source,
      destination: DOCS_FOLDER,
      copyMatch: 'docs',
    });
  } else {
    logger.error(`Local path ${logger.red(source)} does not exist`);
    return process.exit(1);
  }

  logger.info('Copying additional content from website repository');
  await copyNewContent(DOCS_FOLDER);

  logger.info('Finding, validating, and uncommenting API history blocks');
  await preprocessApiHistory(DOCS_FOLDER);

  logger.info('Fixing markdown');
  await fixContent('docs', 'latest');

  logger.info('Adding automatic frontmatter');
  await addFrontmatterToAllDocs(DOCS_FOLDER);

  // Last, as the steps above look for content in HTML comments, or don't
  // expect content in comments to be visible
  logger.info('Converting HTML comments to MDX comments');
  await convertHtmlComments('docs', 'latest');

  // Explicit IDs go through Crowdin, so translated headings keep their
  // English IDs and links to them (e.g. `app.md#event-ready`) keep working.
  // The blog is left out, as markdownlint doesn't understand them in link
  // fragments: `prepare-i18n-content.ts` gives its translations English IDs.
  logger.info('Writing explicit heading IDs');
  const updated = await writeHeadingIds(DOCS_FOLDER);
  logger.info(`Wrote heading IDs in ${logger.green(String(updated))} file(s)`);
};

start(process.argv[2]);
