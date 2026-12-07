import {TestAdapter} from '@yeoman/adapter/testing';
import _ from 'lodash';
import nock from 'nock';
import registryUrlFactory from 'registry-url';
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

const orderedAnswers = ({toInstall, searchTerm}) => ({
  _searchTerm: searchTerm,
  get searchTerm() {
    return this._searchTerm.shift();
  },
  _toInstall: toInstall,
  get toInstall() {
    return this._toInstall.shift();
  },
});

const closedProcess = (code, signal = null) => ({
  on: exnode.fn().mockImplementation(function (name, callback) {
    if (name === 'close') {
      callback(code, signal);
    }

    return this;
  }),
});

const spawn = await exnode.mock('cross-spawn', {
  spawn: exnode.fn().mockReturnValue(closedProcess(0)),
});

exnode.spyOn(_, 'memoize').mockImplementation(function_ => function_);
await exnode.mock('../lib/deny-list.js', {
  default: [
    'generator-blacklist-1',
    'generator-blacklist-2',
  ],
});
const {install} = await import('../lib/routes/install.js');
exnode.resetModules();
_.memoize.mockRestore();

const registryUrl = registryUrlFactory();

describe('install route', () => {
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

    router.registerRoute('install', install);
    env.registerStub(_.noop, 'generator-unicorn');
  });

  afterEach(() => {
    exnode.clearAllMocks();
    nock.cleanAll();
  });

  describe('npm success with results', () => {
    let packages;
    let pkgData;

    beforeEach(() => {
      packages = [
        {
          name: 'generator-unicorn',
          description: 'some unicorn',
        },
        {
          name: 'generator-unrelated',
          description: 'some description',
        },
        {
          name: 'generator-unicorn-1',
          description: 'foo description',
        },
        {
          name: 'generator-foo',
          description: 'description with unicorn word',
        },
        {
          name: 'generator-blacklist-1',
          description: 'foo description',
        },
        {
          name: 'generator-blacklist-2',
          description: 'foo description',
        },
        {
          name: 'generator-blacklist-3',
          description: 'foo description',
        },
      ];

      pkgData = {
        'dist-tags': {
          latest: '1.0.0',
        },
        versions: {
          '1.0.0': {
            name: 'test',
          },
        },
      };

      nock(registryUrl)
        .get('/-/v1/search')
        .query(true)
        .times(4)
        .reply(200, {objects: packages.map(data => ({package: data}))})
        .filteringPath(/^\/[^?]+$/gv, '/pkg')
        .get('/pkg')
        .times(4)
        .reply(200, pkgData);
    });

    it('filters already installed generators and match search term', async () => {
      adapter.addAnswers(orderedAnswers({searchTerm: ['unicorn'], toInstall: ['home']}));

      await router.navigate('install');

      expect(adapter.calls).toHaveLength(2);
      const {choices} = adapter.calls[1].question;
      expect(choices).toMatchObject(expect.arrayContaining([
        expect.objectContaining({value: 'generator-foo'}),
        expect.objectContaining({value: 'generator-unicorn-1'}),
      ]));
      expect(choices).toMatchObject(expect.not.arrayContaining([expect.objectContaining({value: 'generator-unicorn'})]));
      expect(choices).toMatchObject(expect.not.arrayContaining([expect.objectContaining({value: 'generator-unrelated'})]));
    });

    it('filters blacklisted generators and match search term', async () => {
      adapter.addAnswers(orderedAnswers({searchTerm: ['blacklist'], toInstall: ['home']}));

      await router.navigate('install');

      const {choices} = adapter.calls[1].question;
      expect(_.filter(choices, {value: 'generator-blacklist-1'})).toHaveLength(0);
      expect(_.filter(choices, {value: 'generator-blacklist-2'})).toHaveLength(0);
      expect(_.filter(choices, {value: 'generator-blacklist-3'})).toHaveLength(1);
    });

    it('allow redo the search', async () => {
      adapter.addAnswers(orderedAnswers({searchTerm: ['unicorn', 'unicorn'], toInstall: ['install', 'home']}));

      await router.navigate('install');

      expect(adapter.calls[2].question.name).toBe('searchTerm');
    });

    it('allow going back home', async () => {
      adapter.addAnswers(orderedAnswers({searchTerm: ['unicorn'], toInstall: ['home']}));

      await router.navigate('install');

      expect(homeRoute).toHaveBeenCalledTimes(1);
    });

    it('install a generator', async () => {
      adapter.addAnswers(orderedAnswers({searchTerm: ['unicorn'], toInstall: ['generator-unicorn', 'home']}));

      await router.navigate('install');

      expect(spawn.spawn).toHaveBeenCalledTimes(1);
      expect(spawn.spawn).toHaveBeenCalledWith('npm', ['install', '--global', 'generator-unicorn'], {stdio: 'inherit'});
      expect(homeRoute).toHaveBeenCalledTimes(1);
    });

    describe('when npm install fails', () => {
      let log;
      let error;

      beforeEach(() => {
        log = exnode.spyOn(console, 'log').mockImplementation(_.noop);
        error = exnode.spyOn(console, 'error').mockImplementation(_.noop);
        adapter.addAnswers(orderedAnswers({searchTerm: ['unicorn'], toInstall: ['generator-unicorn', 'home']}));
      });

      afterEach(() => {
        log.mockRestore();
        error.mockRestore();
      });

      it('reports the exit code instead of success', async () => {
        spawn.spawn.mockReturnValueOnce(closedProcess(1));

        await router.navigate('install');

        expect(log).not.toHaveBeenCalledWith(expect.stringContaining('I just installed a generator'));
        expect(error).toHaveBeenCalledWith(expect.stringContaining('Failed to install generator-unicorn (npm exited with code 1)'));
        expect(homeRoute).toHaveBeenCalledTimes(1);
      });

      it('reports the signal that interrupted npm', async () => {
        spawn.spawn.mockReturnValueOnce(closedProcess(null, 'SIGINT'));

        await router.navigate('install');

        expect(log).not.toHaveBeenCalledWith(expect.stringContaining('I just installed a generator'));
        expect(error).toHaveBeenCalledWith(expect.stringContaining('Failed to install generator-unicorn (npm exited with signal SIGINT)'));
      });
    });
  });

  describe('npm success without results', () => {
    beforeEach(() => {
      nock(registryUrl)
        .get('/-/v1/search')
        .query(true)
        .reply(200, {
          objects: [
            {
              package: {
                name: 'generator-unrelated',
                description: 'some description',
              },
            },
            {
              package: {
                name: 'generator-unrelevant',
                description: 'some description',
              },
            },
          ],
        });
    });

    it('list options if search have no results', async () => {
      adapter.addAnswers(orderedAnswers({searchTerm: ['foo'], toInstall: ['home']}));

      await router.navigate('install');

      const {choices} = adapter.calls[1].question;
      expect(_.map(choices, 'value')).toStrictEqual(['install', 'home']);
    });
  });
});
