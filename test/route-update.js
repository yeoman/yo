import {TestAdapter} from '@yeoman/adapter/testing';
import {
  afterEach,
  beforeEach,
  describe,
  exnode,
  expect,
  it,
} from 'expect-node';
import Router from '../lib/router.js';
import * as helpers from './helpers.js';

const {spawn: crossSpawn} = await exnode.mock('cross-spawn', {spawn: exnode.fn()});
const {update} = await import('../lib/routes/update.js');
exnode.resetModules();

describe('update route', () => {
  let spawnStub;
  let env;
  let homeRoute;
  let router;
  /**
  @type {TestAdapter}
  */
  let adapter;

  beforeEach(async () => {
    env = await helpers.fakeEnv();

    homeRoute = exnode.fn().mockResolvedValue();
    adapter = new TestAdapter();
    router = new Router({adapter, env});
    router.registerRoute('home', homeRoute);

    spawnStub = helpers.fakeCrossSpawn('close');
    crossSpawn.mockImplementation(spawnStub);

    router.registerRoute('update', update);
  });

  afterEach(() => {
    exnode.clearAllMocks();
  });

  it('allows updating generators and return user to home screen', async () => {
    const generators = ['generator-cat', 'generator-unicorn'];
    adapter.addAnswers({generators});

    await router.navigate('update');

    expect(spawnStub).toHaveBeenCalledWith(
      'npm',
      ['install', '--global', ...generators],
      {stdio: 'inherit'},
    );
    expect(homeRoute).toHaveBeenCalledTimes(1);
    expect(env.lookup).toHaveBeenCalledTimes(1);
  });
});
