import {describe, expect, it} from 'expect-node';
import {createGeneratorList} from '../lib/utils/generator-list.js';

const fakeEnv = metas => ({getGeneratorsMeta: () => metas});

describe('createGeneratorList', () => {
  it('lists the generators with the version of their package', () => {
    const getPackageVersion = () => '1.2.3';
    const list = createGeneratorList(fakeEnv({
      'foo:app': {getPackageVersion},
      'foo:bar': {getPackageVersion},
      'baz:app': {getPackageVersion: () => '4.5.6'},
    }));

    expect(list).toBe('  foo (1.2.3)\n    bar\n  baz (4.5.6)\n');
  });

  it('lists a generator without version', () => {
    const list = createGeneratorList(fakeEnv({
      'foo:app': {getPackageVersion: () => undefined},
      'bar:app': {},
    }));

    expect(list).toBe('  foo\n\n  bar\n');
  });

  it('tells when there is no generator', () => {
    expect(createGeneratorList(fakeEnv({}))).toContain('Couldn\'t find any generators');
  });
});
