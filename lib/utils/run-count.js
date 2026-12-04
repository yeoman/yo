/**
 The times each generator was run, by its name, from the config of yo.
 @param {import('../router.js').default} app
 @returns {Record<string, number>}
 */
export const getGeneratorRunCount = app => /** @type {Record<string, number>} */ (app.conf.get('generatorRunCount'));
