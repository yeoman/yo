import path from 'node:path';
import process from 'node:process';
import {execFile} from 'node:child_process';
import {
  afterEach,
  beforeEach,
  describe,
  exnode,
  expect,
  it,
} from 'expect-node';
import pkg from '../lib/utils/project-package.js';
import {getDirname} from '../lib/utils/node-shims.js';

const __dirname = getDirname(import.meta.url);

// Disable update-notifier
process.env.NODE_ENV = 'test';

describe('bin', () => {
  describe('mocked', () => {
    let env;
    let origArgv;
    let origExit;

    beforeEach(async () => {
      origArgv = process.argv;
      origExit = process.exit;
      const {createEnv} = await import('yeoman-environment');
      env = createEnv();
    });

    afterEach(() => {
      process.argv = origArgv;
      process.exit = origExit;
    });

    it('should exit with status 1 if there were errors', done => {
      let isCalled = false;
      process.exit = argument => {
        if (isCalled) {
          // Exit can be called more than once
          return;
        }

        isCalled = true;
        expect(argument, 'exit code should be 1').toBe(1);
        done();
      };

      process.argv = ['node', path.resolve(__dirname, '..', pkg.bin.yo), 'non-existent'];

      exnode.spyOn(env, 'lookup').mockReturnValue();

      (async () => {
        await import('../lib/cli.js');
      })();
    });
  });

  it('should return the version', callback => {
    const cp = execFile('node', [
      path.resolve(__dirname, '..', pkg.bin.yo),
      '--version',
    ]);
    const expected = pkg.version;

    cp.stdout.on('data', data => {
      expect(data.toString().replaceAll(/\r\n|\n/gv, '')).toBe(expected);
      callback();
    });
  });

  it('should output available generators when `--generators` flag is supplied', callback => {
    const cp = execFile('node', [path.resolve(__dirname, '..', pkg.bin.yo), '--generators']);

    cp.stdout.once('data', data => {
      expect(data.length > 0).toBeTruthy();
      expect(data).not.toMatch(/\[/v);
      callback();
    });
  });

  it('should support the `--local-only` flag', callback => {
    const cp = execFile('node', [
      path.resolve(__dirname, '..', pkg.bin.yo),
      '--generators',
      '--local-only',
    ]);

    cp.stdout.once('data', data => {
      expect(data.length > 0).toBeTruthy();
      expect(data).not.toMatch(/\[/v);
      callback();
    });
  });
});
