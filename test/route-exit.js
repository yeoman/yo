import {beforeEach, describe, exnode} from 'expect-node';
import Router from '../lib/router.js';
import {exit} from '../lib/routes/exit.js';

describe('exit route', () => {
  let router;

  beforeEach(() => {
    router = new Router({env: exnode.fn()});
    router.registerRoute('exit', exit);
  });
});
