import {TestAdapter} from '@yeoman/adapter/testing';
import sinon from 'sinon';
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

let homeRoute;
let router;

describe('help route', () => {
  /**
  @type {TestAdapter}
  */
  let adapter;

  beforeEach(async () => {
    homeRoute = sinon.stub().returns(Promise.resolve());
    adapter = new TestAdapter();
    router = new Router({adapter, env: sinon.stub()});
    router.registerRoute('home', homeRoute);
    router.registerRoute('help', helpRoute);
  });

  afterEach(() => {
    exnode.clearAllMocks();
  });

  it('allow returning home', async () => {
    adapter.addAnswers({whereTo: 'home'});

    await router.navigate('help');

    sinon.assert.calledOnce(homeRoute);
  });

  it('open urls in browsers', async () => {
    const url = 'https://yeoman.io';
    adapter.addAnswers({whereTo: url});

    await router.navigate('help');

    expect(open).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledWith(url);
  });
});
