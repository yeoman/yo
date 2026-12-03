import fs from 'node:fs';
import {
  afterEach,
  beforeEach,
  describe,
  exnode,
  expect,
  it,
} from 'expect-node';
import globalConfig from '../lib/utils/global-config.js';

describe('global config', () => {
  beforeEach(() => {});

  afterEach(() => {
    exnode.restoreAllMocks();
  });

  describe('.getAll()', () => {
    it('when config file exists', () => {
      exnode.spyOn(fs, 'existsSync').mockReturnValue(true);
      exnode.spyOn(fs, 'readFileSync').mockReturnValue('{"foo": "bar"}');
      expect(globalConfig.getAll()).toStrictEqual({foo: 'bar'});
    });

    it('when config file doesn\'t exists', () => {
      exnode.spyOn(fs, 'existsSync').mockReturnValue(false);
      expect(globalConfig.getAll()).toStrictEqual({});
    });
  });

  describe('.hasContent()', () => {
    it('when config is present', () => {
      exnode.spyOn(fs, 'existsSync').mockReturnValue(true);
      exnode.spyOn(fs, 'readFileSync').mockReturnValue('{"foo": "bar"}');
      expect(globalConfig.hasContent()).toBeTruthy();
    });

    it('when config is not present', () => {
      exnode.spyOn(fs, 'existsSync').mockReturnValue(true);
      exnode.spyOn(fs, 'readFileSync').mockReturnValue('{}');
      expect(globalConfig.hasContent()).toBeFalsy();
    });
  });

  it('.remove()', () => {
    exnode.spyOn(fs, 'existsSync').mockReturnValue(true);
    exnode.spyOn(fs, 'writeFileSync').mockReturnValue();
    exnode.spyOn(fs, 'readFileSync').mockReturnValue('{"foo": "bar", "baz": "qux"}');

    globalConfig.remove('foo');
    expect(fs.writeFileSync).toHaveBeenCalledWith(globalConfig.path, '{\n  "baz": "qux"\n}');
  });

  it('.removeAll()', () => {
    exnode.spyOn(fs, 'writeFileSync').mockReturnValue();
    globalConfig.removeAll();
    expect(fs.writeFileSync).toHaveBeenCalledWith(globalConfig.path, '{}');
  });
});
