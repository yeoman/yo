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

const {default: open} = await exnode.mock('open');
const {help: helpRoute} = await import('../lib/routes/help.js');
exnode.resetModules();

describe('help route', () => {
  let homeRoute;
  let router;
  /**
  @type {TestAdapter}
  */
  let adapter;

  beforeEach(async () => {
    homeRoute = exnode.fn().mockResolvedValue();
    adapter = new TestAdapter();
    router = new Router({adapter, env: exnode.fn()});
    router.registerRoute('home', homeRoute);
    router.registerRoute('help', helpRoute);
  });

  afterEach(() => {
    exnode.clearAllMocks();
  });

  it('allow returning home', async () => {
    adapter.addAnswers({whereTo: 'home'});

    await router.navigate('help');

    expect(homeRoute).toHaveBeenCalledTimes(1);
  });

  it('open urls in browsers', async () => {
    const url = 'https://yeoman.io';
    adapter.addAnswers({whereTo: url});

    await router.navigate('help');

    expect(open).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledWith(url);
  });
});
