
import _ from 'lodash';
import chalk from 'chalk';
import {spawn} from 'cross-spawn';
import sortOn from 'sort-on';
import figures from 'figures';
import {npmKeyword} from 'npm-keyword';
import packageJson from 'package-json';
import denyList from '../deny-list.js';

const OFFICIAL_GENERATORS = new Set([
  'generator-angular',
  'generator-backbone',
  'generator-bootstrap',
  'generator-chrome-extension',
  'generator-chromeapp',
  'generator-commonjs',
  'generator-generator',
  'generator-gruntplugin',
  'generator-gulp-webapp',
  'generator-jasmine',
  'generator-jquery',
  'generator-karma',
  'generator-mobile',
  'generator-mocha',
  'generator-node',
  'generator-polymer',
  'generator-webapp',
]);

/**
 @param {import('../router.js').default} app
 @returns {Promise<unknown>}
 */
export const install = async app => {
  const answers = await app.adapter.prompt([{
    name: 'searchTerm',
    type: 'input',
    message: 'Search npm for generators:',
  }]);

  return searchNpm(app, answers.searchTerm);
};

/**
 @typedef {{name: string, description?: string}} NpmPackage
 */

/**
 @param {NpmPackage} generator
 @param {string} term
 */
const generatorMatchTerm = (generator, term) => `${generator.name} ${generator.description}`.includes(term);
const getAllGenerators = _.memoize(() => npmKeyword('yeoman-generator'));

/**
 @param {import('../router.js').default} app
 @param {string} term
 @returns {Promise<NpmPackage[]>}
 */
async function searchMatchingGenerators(app, term) {
  const installedGenerators = app.env.getGeneratorNames();
  const allGenerators = await getAllGenerators();
  return allGenerators.filter(generator => !denyList.includes(generator.name)
    && !installedGenerators.includes(generator.name)
    && generatorMatchTerm(generator, term));
}

/**
 @param {NpmPackage} generator
 */
async function fetchGeneratorInfo(generator) {
  const package_ = await packageJson(generator.name, {fullMetadata: true});
  const isOfficial = OFFICIAL_GENERATORS.has(package_.name);
  const mustache = isOfficial ? chalk.green(` ${figures.mustache} `) : '';

  return {
    name: generator.name.replace(/^generator-/v, '') + mustache + ' ' + chalk.dim(package_.description),
    value: generator.name,
    official: -isOfficial,
  };
}

/**
 @param {import('../router.js').default} app
 @param {string} term
 */
async function searchNpm(app, term) {
  const matches = await searchMatchingGenerators(app, term);
  const packages = await Promise.all(matches.map(generator => fetchGeneratorInfo(generator)));

  return promptInstallOptions(app, sortOn(packages, ['official', 'name']));
}

/**
 @param {import('../router.js').default} app
 @param {Array<{name: string, value: string}>} choices
 @returns {Promise<unknown>}
 */
async function promptInstallOptions(app, choices) {
  const introMessage = choices.length > 0
    ? 'Here\'s what I found. ' + chalk.gray('Official generator → ' + chalk.green(figures.mustache)) + '\n  Install one?'
    : 'Sorry, no results matches your search term';

  const answer = await app.adapter.prompt([{
    name: 'toInstall',
    type: 'select',
    message: introMessage,
    choices: [...choices, {
      name: 'Search again',
      value: 'install',
    }, {
      name: 'Return home',
      value: 'home',
    }],
  }]);

  if (answer.toInstall === 'home' || answer.toInstall === 'install') {
    return app.navigate(answer.toInstall);
  }

  installGenerator(app, answer.toInstall);
}

/**
 @param {import('../router.js').default} app
 @param {string} packageName
 */
function installGenerator(app, packageName) {
  return spawn('npm', ['install', '--global', packageName], {stdio: 'inherit'})
    .on('error', error => {
      throw error;
    })
    .on('close', async (code, signal) => {
      if (code === 0) {
        console.log('\nI just installed a generator by running:\n'
          + chalk.blue.bold('\n    npm install -g ' + packageName + '\n'));
      } else {
        const reason = signal ? `signal ${signal}` : `code ${code}`;
        console.error(chalk.red(`\nFailed to install ${packageName} (npm exited with ${reason}).\n`));
      }

      await app.env.lookup();
      app.updateAvailableGenerators();
      app.navigate('home');
    });
}
