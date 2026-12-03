import sinon from 'sinon';
import {beforeEach, describe} from 'expect-node';
import Router from '../lib/router.js';
import {exit} from '../lib/routes/exit.js';

let router;

describe('exit route', () => {
  beforeEach(() => {
    router = new Router({env: sinon.stub()});
    router.registerRoute('exit', exit);
  });
});
