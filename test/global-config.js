import assert from 'node:assert';
import fs from 'node:fs';
import sinon from 'sinon';
import {
  afterEach,
  beforeEach,
  describe,
  it,
} from 'expect-node';
import globalConfig from '../lib/utils/global-config.js';

let sandbox;

describe('global config', () => {
  beforeEach(() => {
    sandbox = sinon.createSandbox();
  });

  afterEach(() => {
    sandbox.restore();
  });

  describe('.getAll()', () => {
    it('when config file exists', () => {
      sandbox.stub(fs, 'existsSync').returns(true);
      sandbox.stub(fs, 'readFileSync').returns('{"foo": "bar"}');
      assert.deepStrictEqual(globalConfig.getAll(), {foo: 'bar'});
    });

    it('when config file doesn\'t exists', () => {
      sandbox.stub(fs, 'existsSync').returns(false);
      assert.deepStrictEqual(globalConfig.getAll(), {});
    });
  });

  describe('.hasContent()', () => {
    it('when config is present', () => {
      sandbox.stub(fs, 'existsSync').returns(true);
      sandbox.stub(fs, 'readFileSync').returns('{"foo": "bar"}');
      assert.ok(globalConfig.hasContent());
    });

    it('when config is not present', () => {
      sandbox.stub(fs, 'existsSync').returns(true);
      sandbox.stub(fs, 'readFileSync').returns('{}');
      assert.ok(!globalConfig.hasContent());
    });
  });

  it('.remove()', () => {
    sandbox.stub(fs, 'existsSync').returns(true);
    sandbox.stub(fs, 'writeFileSync');
    sandbox.stub(fs, 'readFileSync').returns('{"foo": "bar", "baz": "qux"}');

    globalConfig.remove('foo');
    sinon.assert.calledWith(fs.writeFileSync, globalConfig.path, '{\n  "baz": "qux"\n}');
  });

  it('.removeAll()', () => {
    sandbox.stub(fs, 'writeFileSync');
    globalConfig.removeAll();
    sinon.assert.calledWith(fs.writeFileSync, globalConfig.path, '{}');
  });
});
