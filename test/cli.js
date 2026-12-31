import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import {execFile} from 'node:child_process';
import {spawnSync} from 'cross-spawn';
import {
  afterEach,
  beforeEach,
  describe,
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
    let origArgv;
    let origExit;

    beforeEach(() => {
      origArgv = process.argv;
      origExit = process.exit;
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
      expect(data.length).toBeGreaterThan(0);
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
      expect(data.length).toBeGreaterThan(0);
      expect(data).not.toMatch(/\[/v);
      callback();
    });
  });

  describe('npm scripts', () => {
    let project;
    let nested;

    beforeEach(() => {
      const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'yo-npm-'));
      project = fs.realpathSync(temporaryDirectory);
      nested = path.join(project, 'nested');
      fs.mkdirSync(nested);
      const cliPath = path.resolve(__dirname, '..', pkg.bin.yo);
      const command = `node "${cliPath}" ./generator.js --help --local-only`;
      fs.writeFileSync(path.join(project, 'package.json'), JSON.stringify({
        name: 'yo-test',
        type: 'module',
        scripts: {
          generate: command,
          write: `node "${cliPath}" ./generator.js --skip-install --local-only`,
          'generate:cd': `cd nested && node "${cliPath}" ../generator.js --help --local-only`,
        },
      }));
      fs.copyFileSync(path.join(__dirname, 'fixtures', 'npm-generator.js'), path.join(project, 'generator.js'));
    });

    afterEach(() => {
      fs.rmSync(project, {recursive: true, force: true});
    });

    it('uses the directory where npm run was invoked', () => {
      const result = spawnSync('npm', ['run', 'generate', '--silent'], {
        cwd: nested,
        encoding: 'utf8',
      });
      expect(result.status, result.stderr).toBe(0);
      expect(result.stdout.trim()).toBe(nested);
    });

    it('writes generated files in the invocation directory instead of the root', () => {
      const result = spawnSync('npm', ['run', 'write', '--silent'], {
        cwd: nested,
        encoding: 'utf8',
      });
      expect(result.status, result.stderr).toBe(0);
      expect(fs.readFileSync(path.join(nested, 'generated.txt'), 'utf8')).toBe('generated');
      expect(fs.existsSync(path.join(project, 'generated.txt'))).toBe(false);
    });

    it('preserves the working directory when yo is run directly', () => {
      const environment = {...process.env};
      delete environment.INIT_CWD;
      delete environment.npm_package_json;
      delete environment.npm_lifecycle_event;
      const result = spawnSync(process.execPath, [
        path.resolve(__dirname, '..', pkg.bin.yo),
        path.join(project, 'generator.js'),
        '--skip-install',
        '--local-only',
      ], {
        cwd: nested,
        env: environment,
        encoding: 'utf8',
      });
      expect(result.status, result.stderr).toBe(0);
      expect(fs.readFileSync(path.join(nested, 'generated.txt'), 'utf8')).toBe('generated');
      expect(fs.existsSync(path.join(project, 'generated.txt'))).toBe(false);
    });

    it('preserves an explicit directory change in a script', () => {
      const result = spawnSync('npm', ['run', 'generate:cd', '--silent'], {
        cwd: project,
        encoding: 'utf8',
      });
      expect(result.status, result.stderr).toBe(0);
      expect(result.stdout.trim()).toBe(nested);
    });

    it('preserves the target project selected by npm --prefix', () => {
      const result = spawnSync('npm', ['--prefix', project, 'run', 'generate', '--silent'], {
        cwd: path.dirname(project),
        encoding: 'utf8',
      });
      expect(result.status, result.stderr).toBe(0);
      expect(result.stdout.trim()).toBe(project);
    });
  });
});
