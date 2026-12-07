/**
 List the generators of the environment, each with the version of its package and its sub-generators.

 @param {import('yeoman-environment').default} env
 @returns {string}
 */
export function createGeneratorList(env) {
  /**
  @type {Record<string, {version?: string; subGenerators: string[]}>}
  */
  const generatorsByName = {};
  for (const [namespace, meta] of Object.entries(env.getGeneratorsMeta())) {
    const [generatorName, ...parts] = namespace.split(':');

    // If first time we found this generator, prepare to save all its sub-generators
    generatorsByName[generatorName] ||= {subGenerators: []};
    generatorsByName[generatorName].version ??= meta.getPackageVersion?.();

    // If sub-generator (!== app), save it
    if (parts[0] !== 'app') {
      generatorsByName[generatorName].subGenerators.push(parts.join(':'));
    }
  }

  if (Object.keys(generatorsByName).length === 0) {
    return '  Couldn\'t find any generators, did you install any? Troubleshoot issues by running\n\n  $ yo doctor';
  }

  return Object.entries(generatorsByName).map(([generator, {version, subGenerators}]) => {
    const name = version ? `${generator} (${version})` : generator;
    return `  ${name}\n${subGenerators.map(subGenerator => `    ${subGenerator}`).join('\n')}`;
  }).join('\n');
}
