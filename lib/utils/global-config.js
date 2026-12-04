import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

// Path to the config file
const globalConfigPath = path.join(os.homedir(), '.yo-rc-global.json');

/**
 @param {Record<string, unknown>} content
 */
function write(content) {
  fs.writeFileSync(globalConfigPath, JSON.stringify(content, null, '  '));
}

/**
 Return the content from `.yo-rc-global.json` as JSON object.
 @returns {Record<string, unknown>} The store content
 */
function getAll() {
  return fs.existsSync(globalConfigPath) ? JSON.parse(fs.readFileSync(globalConfigPath, 'utf8')) : {};
}

/**
 Delete the config with the given name from the global config.
 @param {string} name The generator which will be deleted
 */
function remove(name) {
  if (typeof name !== 'string') {
    return;
  }

  const content = getAll();
  delete content[name];
  write(content);
}

/**
 Delete all config the global config.
 */
function removeAll() {
  write({});
}

/**
 Indicates whether the global config has content or not.
 @returns {boolean}
 */
function hasContent() {
  return Object.keys(getAll()).length > 0;
}

const globalConfig = {
  getAll,
  remove,
  removeAll,
  hasContent,
  path: globalConfigPath,
};

export default globalConfig;
