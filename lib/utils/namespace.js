/**
 @param {string} namespace
 @returns {string}
 */
export function namespaceToName(namespace) {
  return namespace.split(':', 1)[0];
}
