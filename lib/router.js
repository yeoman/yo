import path from 'node:path';
import titleize from 'titleize';
import humanizeString from 'humanize-string';
import {readPackageUpSync} from 'read-package-up';
import updateNotifier from 'update-notifier';
import Configstore from 'configstore';
import {namespaceToName} from './utils/namespace.js';
import pkg from './utils/project-package.js';

/**
 @typedef {(app: Router, argument?: unknown) => unknown} RouteHandler
 */

/**
 @typedef {import('read-package-up').NormalizedPackageJson & {
   namespace?: string;
   appGenerator?: boolean;
   prettyName?: string;
   update?: {latest: string; current: string};
   updateAvailable?: boolean;
 }} GeneratorPackage
 */

/**
 The router is in charge of handling `yo` different screens.
 */
export default class Router {
  /**
  @type {import('yeoman-environment').default}
  */
  env;
  /**
  @type {import('@yeoman/adapter/types').InputOutputAdapter}
  */
  adapter;
  /**
  @type {Record<string, RouteHandler>}
  */
  routes = {};
  /**
  @type {Configstore}
  */
  conf;
  /**
  @type {Record<string, GeneratorPackage>}
  */
  generators = {};

  /**
   @param {object} options
   @param {import('yeoman-environment').default} options.env A yeoman environment instance
   @param {import('@yeoman/adapter/types').InputOutputAdapter} [options.adapter] The adapter, the one of the environment by default
   @param {Configstore} [options.config] An optional config store instance
   */
  constructor({adapter, env, config}) {
    this.env = env;
    this.adapter = adapter ?? env.adapter;
    this.conf = config || new Configstore(pkg.name, {
      generatorRunCount: {},
    });
  }

  /**
   Navigate to a route
   @param {string} name Route name
   @param {unknown} [argument] A single argument to pass to the route handler
   @returns {Promise<this>}
   */
  async navigate(name, argument) {
    if (typeof this.routes[name] === 'function') {
      await this.routes[name].call(null, this, argument);
      return this;
    }

    throw new Error(`No routes called: ${name}`);
  }

  /**
   Register a route handler
   @param {string} name Name of the route
   @param {RouteHandler} handler Route handler
   */
  registerRoute(name, handler) {
    this.routes[name] = handler;
    return this;
  }

  /**
   Update the available generators in the app
   TODO: Move this function elsewhere, try to make it stateless.
   */
  updateAvailableGenerators() {
    this.generators = {};

    /**
     @param {{namespace: string, resolved?: string}} generator
     */
    const resolveGenerators = generator => {
      // Skip sub generators
      if (!/:(?:app|all)$/v.test(generator.namespace)) {
        return;
      }

      const package_ = generator.resolved ? readPackageUpSync({cwd: path.dirname(generator.resolved)})?.packageJson : undefined;

      if (!package_) {
        return;
      }

      package_.namespace = generator.namespace;
      package_.appGenerator = true;
      package_.prettyName = titleize(humanizeString(namespaceToName(generator.namespace)));
      package_.update = updateNotifier({pkg: package_}).update;

      if (package_.update && package_.version !== package_.update.latest) {
        package_.updateAvailable = true;
      }

      this.generators[package_.name] = package_;
    };

    for (const generator of Object.values(this.env.getGeneratorsMeta())) {
      resolveGenerators(generator);
    }
  }
}
