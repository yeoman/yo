import assert from 'node:assert';
import fs from 'node:fs';
import {TestAdapter} from '@yeoman/adapter/testing';
import sinon from 'sinon';
import Configstore from 'configstore';
import {
  afterEach,
  beforeEach,
  describe,
  it,
} from 'expect-node';
import Router from '../lib/router.js';
import {run as runRoute} from '../lib/routes/run.js';
import {fakeEnv} from './helpers.js';

const config = new Configstore('yoyo-test-purposes', {
  generatorRunCount: {},
});

let env;
let router;

describe('run route', () => {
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
    assert.strictEqual(config.get('generatorRunCount').foo, undefined);
    await router.navigate('run', 'foo:app');

    assert.strictEqual(config.get('generatorRunCount').foo, 1);
    sinon.assert.calledWith(env.run, 'foo:app');

    await router.navigate('run', 'foo:app');
    assert.strictEqual(config.get('generatorRunCount').foo, 2);
  });
});
