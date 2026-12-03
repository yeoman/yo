import {TestAdapter} from '@yeoman/adapter/testing';
import sinon from 'sinon';
import {
  afterEach,
  beforeEach,
  describe,
  exnode,
  it,
} from 'expect-node';
import Router from '../lib/router.js';
import * as helpers from './helpers.js';

const {spawn: crossSpawn} = await exnode.mock('cross-spawn', {spawn: exnode.fn()});
const {update} = await import('../lib/routes/update.js');
exnode.resetModules();

let spawnStub;
let env;
let homeRoute;
let router;

describe('update route', () => {
  /**
  @type {TestAdapter}
  */
  let adapter;

  beforeEach(async () => {
    env = await helpers.fakeEnv();

    homeRoute = sinon.stub().returns(Promise.resolve());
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

    sinon.assert.calledWith(
      spawnStub,
      'npm',
      ['install', '--global', ...generators],
    );
    sinon.assert.calledOnce(homeRoute);
    sinon.assert.calledOnce(env.lookup);
  });
});
