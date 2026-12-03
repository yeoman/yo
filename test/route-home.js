import {TestAdapter} from '@yeoman/adapter/testing';
import _ from 'lodash';
import {
  beforeEach,
  describe,
  exnode,
  expect,
  it,
} from 'expect-node';
import Router from '../lib/router.js';
import {home} from '../lib/routes/home.js';
import {fakeEnv} from './helpers.js';

describe('home route', () => {
  let env;
  let helpRoute;
  let installRoute;
  let router;
  let runRoute;
  let updateRoute;
  /**
  @type {TestAdapter}
  */
  let adapter;

  beforeEach(async () => {
    env = await fakeEnv();
    adapter = new TestAdapter();
    router = new Router({adapter, env});
    router.registerRoute('home', home);
    runRoute = exnode.fn().mockResolvedValue();
    router.registerRoute('run', runRoute);
    helpRoute = exnode.fn().mockResolvedValue();
    router.registerRoute('help', helpRoute);
    installRoute = exnode.fn().mockResolvedValue();
    router.registerRoute('install', installRoute);
    updateRoute = exnode.fn().mockResolvedValue();
    router.registerRoute('update', updateRoute);
  });

  it('allow going to help', async () => {
    adapter.addAnswers({whatNext: 'help'});

    await router.navigate('home');

    expect(helpRoute).toHaveBeenCalledTimes(1);
  });

  it('allow going to install', async () => {
    adapter.addAnswers({whatNext: 'install'});

    await router.navigate('home');

    expect(installRoute).toHaveBeenCalledTimes(1);
  });

  it('does not display update options if no generators is installed', async () => {
    router.generator = [];
    adapter.addAnswers({whatNext: 'exit'});

    await router.navigate('home');

    expect(_.map(adapter.calls[0].question.choices, 'value')).not.toContain('update');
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

    expect(_.map(adapter.calls[0].question.choices, 'value')).toContain('update');
    expect(updateRoute).toHaveBeenCalledTimes(1);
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

    expect(adapter.calls[0].question.choices[1].value.generator).toBe('unicorn:app');
    expect(runRoute).toHaveBeenCalledWith(router, 'unicorn:app');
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

    expect(adapter.calls[0].question.choices[1].name.includes('♥ Update Available!')).toBeTruthy();
  });
});
