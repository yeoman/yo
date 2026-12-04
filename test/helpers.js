import {exnode} from 'expect-node';
import {createEnv} from 'yeoman-environment';

export const fakeCrossSpawn = event => exnode.fn().mockReturnValue({
  on(name, callback) {
    if (name === event) {
      callback();
    }

    return this;
  },
});

export const fakeEnv = () => {
  const env = createEnv();
  exnode.spyOn(env, 'lookup').mockReturnValue();
  exnode.spyOn(env, 'run').mockReturnValue();
  return env;
};
