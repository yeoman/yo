import chalk from 'chalk';
import {namespaceToName} from '../utils/namespace.js';
import {getGeneratorRunCount} from '../utils/run-count.js';

/**
 @param {import('../router.js').default} app
 @param {unknown} [argument] The namespace of the generator
 @returns {Promise<unknown>}
 */
export const run = async (app, argument) => {
  const name = /** @type {string} */ (argument);
  const baseName = namespaceToName(name);

  console.log(chalk.yellow('\nMake sure you are in the directory you want to scaffold into.')
    + chalk.dim('\nThis generator can also be run with: ')
    + chalk.blue(`yo ${baseName}\n`));

  // Save the generator run count
  const generatorRunCount = getGeneratorRunCount(app);
  generatorRunCount[baseName] = generatorRunCount[baseName] + 1 || 1;
  app.conf.set('generatorRunCount', generatorRunCount);
  return app.env.run(name);
};
