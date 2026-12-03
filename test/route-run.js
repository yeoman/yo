import fs from 'node:fs';
import {TestAdapter} from '@yeoman/adapter/testing';
import Configstore from 'configstore';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'expect-node';
import Router from '../lib/router.js';
import {run as runRoute} from '../lib/routes/run.js';
import {fakeEnv} from './helpers.js';

const config = new Configstore('yoyo-test-purposes', {
  generatorRunCount: {},
});

describe('run route', () => {
  let env;
  let router;
  /**
  @type {TestAdapter}
  */
  let adapter;

  beforeEach(async () => {
    env = await fakeEnv();
    adapter = new TestAdapter();
    router = new Router({adapter, env, config});
    router.registerRoute('run', runRoute);
  });

  afterEach(() => {
    fs.unlinkSync(config.path);
  });

  it('run a generator', async () => {
    expect(config.get('generatorRunCount').foo).toBe(undefined);
    await router.navigate('run', 'foo:app');

    expect(config.get('generatorRunCount').foo).toBe(1);
    expect(env.run).toHaveBeenCalledWith('foo:app');

    await router.navigate('run', 'foo:app');
    expect(config.get('generatorRunCount').foo).toBe(2);
  });
});
