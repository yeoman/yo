import assert from 'node:assert';
import {TestAdapter} from '@yeoman/adapter/testing';
import sinon from 'sinon';
import _ from 'lodash';
import {
  afterEach,
  beforeEach,
  describe,
  exnode,
  it,
} from 'expect-node';
import Router from '../lib/router.js';

const globalConfig = {
  remove: sinon.stub(),
  removeAll: sinon.stub(),
  getAll() {
    return {
      'generator-phoenix': {},
      'generator-unicorn': {},
    };
  },
};

await exnode.mock('../lib/utils/global-config.js', {default: globalConfig});
const {clearConfig} = (await import('../lib/routes/clear-config.js'));
exnode.resetModules();

let homeRoute;
let router;
let sandbox;

describe('clear config route', () => {
  /**
  @type {TestAdapter}
  */
  let adapter;

  beforeEach(async () => {
    sandbox = sinon.createSandbox();
    const config = {
      get() {
        return {
          unicorn: 20,
          phoenix: 10,
        };
      },
    };
    homeRoute = sinon.stub().returns(Promise.resolve());
    adapter = new TestAdapter();
    router = new Router({adapter, env: sinon.stub(), config});
    router.registerRoute('home', homeRoute);

    router.registerRoute('clearConfig', clearConfig);
    router.generators = {
      'generator-unicorn': {
        name: 'generator-unicorn',
        prettyName: 'Unicorn',
        namespace: 'unicorn:app',
      },
      'generator-foo': {
        name: 'generator-foo',
        prettyName: 'Foo',
        namespace: 'foo:app',
      },
    };
  });

  afterEach(() => {
    sandbox.restore();
    exnode.clearAllMocks();
  });

  it('allow returning home', async () => {
    sandbox.stub(adapter, 'prompt').returns(Promise.resolve({whatNext: 'home'}));

    await router.navigate('clearConfig');

    sinon.assert.calledOnce(homeRoute);
  });

  it('allows clearing a generator and return user to home screen', async () => {
    sandbox.stub(adapter, 'prompt').returns(Promise.resolve({whatNext: 'foo'}));

    await router.navigate('clearConfig');

    sinon.assert.calledOnce(globalConfig.remove);
    sinon.assert.calledWith(globalConfig.remove, 'foo');
    sinon.assert.calledOnce(homeRoute);
  });

  it('allows clearing all generators and return user to home screen', async () => {
    sandbox.stub(adapter, 'prompt').returns(Promise.resolve({whatNext: '*'}));

    await router.navigate('clearConfig');

    sinon.assert.calledOnce(globalConfig.removeAll);
    sinon.assert.calledOnce(homeRoute);
  });

  it('shows generator with global config entry', async () => {
    adapter.addAnswers({whatNext: 'foo'});

    await router.navigate('clearConfig');

    const {choices} = adapter.calls[0].question;
    // Clear all generators entry is present
    assert.ok(_.find(choices, {value: '*'}));

    assert.ok(_.find(choices, {value: 'generator-unicorn'}));
    assert.ok(_.find(choices, {value: 'generator-phoenix'}));
    assert.ok(_.find(choices, {name: 'Unicorn'}));
    assert.ok(_.find(choices, {name: 'phoenix\u{1B}[31m (not installed anymore)\u{1B}[39m'})
      || _.find(choices, {name: 'phoenix (not installed anymore)'}));
  });
});
