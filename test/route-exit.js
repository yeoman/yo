import {beforeEach, describe, exnode} from 'expect-node';
import Router from '../lib/router.js';
import {exit} from '../lib/routes/exit.js';

let router;

describe('exit route', () => {
  beforeEach(() => {
    router = new Router({env: exnode.fn()});
    router.registerRoute('exit', exit);
  });
});
