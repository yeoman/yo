import assert from 'node:assert';
import path from 'node:path';
import _ from 'lodash';
import sinon from 'sinon';
import {
  afterEach,
  beforeEach,
  describe,
  exnode,
  it,
} from 'expect-node';
import {fakeEnv} from './helpers.js';

const {readPackageUpSync} = await exnode.mock('read-package-up');
const {default: Router} = await import('../lib/router.js');
exnode.resetModules();

let env;
let route;
let router;

describe('Router', () => {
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
    env.getGeneratorsMeta = sinon.stub();
    router = new Router({env});
  });

  afterEach(() => {
    exnode.clearAllMocks();
  });

  describe('#registerRoute()', () => {
    it('is chainable', () => {
      assert.strictEqual(router.registerRoute('foo', _.noop), router);
    });
  });

  describe('#navigate()', () => {
    beforeEach(() => {
      route = sinon.stub().returns(Promise.resolve());
      router.registerRoute('foo', route);
    });

    it('call a route passing router as first argument', async () => {
      await router.navigate('foo');
      sinon.assert.calledWith(route, router);
      sinon.assert.calledOnce(route);
    });

    it('call a route passing arguments', async () => {
      await router.navigate('foo', 'dummy');
      sinon.assert.calledWith(route, router, 'dummy');
      sinon.assert.calledOnce(route);
    });

    it('throws on invalid route name', async () => {
      await assert.rejects(
        router.navigate.bind(router, 'invalid route name'),
        {message: 'No routes called: invalid route name'},
      );
    });
  });

  describe('#updateAvailableGenerators()', () => {
    beforeEach(() => {
      env.getGeneratorsMeta.returns({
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
      assert.ok(router.generators['xanadu-all'], 'xanadu:all found');
    });

    it('finds generators where an `app` generator is implemented', () => {
      router.updateAvailableGenerators();
      assert.ok(router.generators['phoenix-app'], 'phoenix:app found');
    });

    it('ignores sub-generators', () => {
      router.updateAvailableGenerators();
      assert.ok(!router.generators['phoenix-misc'], 'phoenix:misc ignored');
      assert.ok(!router.generators['phoenix-sub-app'], 'phoenix:sub-app ignored');
    });
  });
});
