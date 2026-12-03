import assert from 'node:assert';
import {TestAdapter} from '@yeoman/adapter/testing';
import _ from 'lodash';
import sinon from 'sinon';
import {beforeEach, describe, it} from 'expect-node';
import Router from '../lib/router.js';
import {home} from '../lib/routes/home.js';
import {fakeEnv} from './helpers.js';

let env;
let helpRoute;
let installRoute;
let router;
let runRoute;
let updateRoute;

describe('home route', () => {
  /**
  @type {TestAdapter}
  */
  let adapter;

  beforeEach(async () => {
    env = await fakeEnv();
    adapter = new TestAdapter();
    router = new Router({adapter, env});
    router.registerRoute('home', home);
    runRoute = sinon.stub().returns(Promise.resolve());
    router.registerRoute('run', runRoute);
    helpRoute = sinon.stub().returns(Promise.resolve());
    router.registerRoute('help', helpRoute);
    installRoute = sinon.stub().returns(Promise.resolve());
    router.registerRoute('install', installRoute);
    updateRoute = sinon.stub().returns(Promise.resolve());
    router.registerRoute('update', updateRoute);
  });

  it('allow going to help', async () => {
    adapter.addAnswers({whatNext: 'help'});

    await router.navigate('home');

    sinon.assert.calledOnce(helpRoute);
  });

  it('allow going to install', async () => {
    adapter.addAnswers({whatNext: 'install'});

    await router.navigate('home');

    sinon.assert.calledOnce(installRoute);
  });

  it('does not display update options if no generators is installed', async () => {
    router.generator = [];
    adapter.addAnswers({whatNext: 'exit'});

    await router.navigate('home');

    assert.strictEqual(_.map(adapter.calls[0].question.choices, 'value').includes('update'), false);
  });

  it('show update menu option if there is installed generators', async () => {
    router.generators = [{
      namespace: 'unicorn:app',
      appGenerator: true,
      prettyName: 'unicorn',
      updateAvailable: false,
    }];

    adapter.addAnswers({whatNext: 'update'});

    await router.navigate('home');

    assert.ok(_.map(adapter.calls[0].question.choices, 'value').includes('update'));
    sinon.assert.calledOnce(updateRoute);
  });

  it('list runnable generators', async () => {
    router.generators = [{
      namespace: 'unicorn:app',
      appGenerator: true,
      prettyName: 'unicorn',
      updateAvailable: false,
    }];

    adapter.addAnswers({
      whatNext: {
        method: 'run',
        generator: 'unicorn:app',
      },
    });

    await router.navigate('home');

    assert.strictEqual(adapter.calls[0].question.choices[1].value.generator, 'unicorn:app');
    sinon.assert.calledWith(runRoute, router, 'unicorn:app');
  });

  it('show update available message behind generator name', async () => {
    router.generators = [{
      namespace: 'unicorn:app',
      appGenerator: true,
      prettyName: 'unicorn',
      updateAvailable: true,
    }];

    adapter.addAnswers({whatNext: 'exit'});

    await router.navigate('home');

    assert.ok(adapter.calls[0].question.choices[1].name.includes('♥ Update Available!'));
  });
});
