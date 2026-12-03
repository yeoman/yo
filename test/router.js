import path from 'node:path';
import _ from 'lodash';
import {
  afterEach,
  beforeEach,
  describe,
  exnode,
  expect,
  it,
} from 'expect-node';
import {fakeEnv} from './helpers.js';

const {readPackageUpSync} = await exnode.mock('read-package-up');
const {default: Router} = await import('../lib/router.js');
exnode.resetModules();

describe('Router', () => {
  let env;
  let router;

  beforeEach(async () => {
    readPackageUpSync.mockImplementation(options => {
      // Turn `/phoenix/app` into `phoenix-app`
      const name = options.cwd.split(path.sep).filter(Boolean).join('-');
      return {
        packageJson: {
          name,
          version: '0.1.0',
        },
      };
    });

    env = await fakeEnv();
    env.getGeneratorsMeta = exnode.fn();
    router = new Router({env});
  });

  afterEach(() => {
    exnode.clearAllMocks();
  });

  describe('#registerRoute()', () => {
    it('is chainable', () => {
      expect(router.registerRoute('foo', _.noop)).toBe(router);
    });
  });

  describe('#navigate()', () => {
    let route;

    beforeEach(() => {
      route = exnode.fn().mockResolvedValue();
      router.registerRoute('foo', route);
    });

    it('call a route passing router as first argument', async () => {
      await router.navigate('foo');
      expect(route).toHaveBeenCalledWith(router, undefined);
      expect(route).toHaveBeenCalledTimes(1);
    });

    it('call a route passing arguments', async () => {
      await router.navigate('foo', 'dummy');
      expect(route).toHaveBeenCalledWith(router, 'dummy');
      expect(route).toHaveBeenCalledTimes(1);
    });

    it('throws on invalid route name', async () => {
      await expect(router.navigate('invalid route name')).rejects.toThrow('No routes called: invalid route name');
    });
  });

  describe('#updateAvailableGenerators()', () => {
    beforeEach(() => {
      env.getGeneratorsMeta.mockReturnValue({
        'xanadu:all': {
          namespace: 'xanadu:all',
          resolved: path.join('xanadu', 'all', 'index.js'),
        },
        'phoenix:app': {
          namespace: 'phoenix:app',
          resolved: path.join('phoenix', 'app', 'index.js'),
        },
        'phoenix:misc': {
          namespace: 'phoenix:misc',
          resolved: path.join('phoenix', 'misc', 'index.js'),
        },
        'phoenix:sub-app': {
          namespace: 'phoenix:sub-app',
          resolved: path.join('phoenix', 'sub-app', 'index.js'),
        },
      });
    });

    it('finds generators where an `all` generator is implemented', () => {
      router.updateAvailableGenerators();
      expect(router.generators['xanadu-all'], 'xanadu:all found').toBeTruthy();
    });

    it('finds generators where an `app` generator is implemented', () => {
      router.updateAvailableGenerators();
      expect(router.generators['phoenix-app'], 'phoenix:app found').toBeTruthy();
    });

    it('ignores sub-generators', () => {
      router.updateAvailableGenerators();
      expect(router.generators['phoenix-misc'], 'phoenix:misc ignored').toBeFalsy();
      expect(router.generators['phoenix-sub-app'], 'phoenix:sub-app ignored').toBeFalsy();
    });
  });
});
