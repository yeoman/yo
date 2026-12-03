import {TestAdapter} from '@yeoman/adapter/testing';
import _ from 'lodash';
import {
  afterEach,
  beforeEach,
  describe,
  exnode,
  expect,
  it,
} from 'expect-node';
import Router from '../lib/router.js';

const globalConfig = {
  remove: exnode.fn(),
  removeAll: exnode.fn(),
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

describe('clear config route', () => {
  let homeRoute;
  let router;
  /**
  @type {TestAdapter}
  */
  let adapter;

  beforeEach(async () => {
    const config = {
      get() {
        return {
          unicorn: 20,
          phoenix: 10,
        };
      },
    };
    homeRoute = exnode.fn().mockResolvedValue();
    adapter = new TestAdapter();
    router = new Router({adapter, env: exnode.fn(), config});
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
    exnode.restoreAllMocks();
    exnode.clearAllMocks();
  });

  it('allow returning home', async () => {
    exnode.spyOn(adapter, 'prompt').mockReturnValue(Promise.resolve({whatNext: 'home'}));

    await router.navigate('clearConfig');

    expect(homeRoute).toHaveBeenCalledTimes(1);
  });

  it('allows clearing a generator and return user to home screen', async () => {
    exnode.spyOn(adapter, 'prompt').mockReturnValue(Promise.resolve({whatNext: 'foo'}));

    await router.navigate('clearConfig');

    expect(globalConfig.remove).toHaveBeenCalledTimes(1);
    expect(globalConfig.remove).toHaveBeenCalledWith('foo');
    expect(homeRoute).toHaveBeenCalledTimes(1);
  });

  it('allows clearing all generators and return user to home screen', async () => {
    exnode.spyOn(adapter, 'prompt').mockReturnValue(Promise.resolve({whatNext: '*'}));

    await router.navigate('clearConfig');

    expect(globalConfig.removeAll).toHaveBeenCalledTimes(1);
    expect(homeRoute).toHaveBeenCalledTimes(1);
  });

  it('shows generator with global config entry', async () => {
    adapter.addAnswers({whatNext: 'foo'});

    await router.navigate('clearConfig');

    const {choices} = adapter.calls[0].question;
    // Clear all generators entry is present
    expect(_.find(choices, {value: '*'})).toBeTruthy();

    expect(_.find(choices, {value: 'generator-unicorn'})).toBeTruthy();
    expect(_.find(choices, {value: 'generator-phoenix'})).toBeTruthy();
    expect(_.find(choices, {name: 'Unicorn'})).toBeTruthy();
    expect(_.find(choices, {name: 'phoenix\u{1B}[31m (not installed anymore)\u{1B}[39m'})
      || _.find(choices, {name: 'phoenix (not installed anymore)'})).toBeTruthy();
  });
});
