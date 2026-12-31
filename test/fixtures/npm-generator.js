import fs from 'node:fs';
import path from 'node:path';
import {EventEmitter} from 'node:events';

// The environment emits generator lifecycle events using Node’s EventEmitter API.
// eslint-disable-next-line unicorn/prefer-event-target
export default class FixtureGenerator extends EventEmitter {
  constructor(_arguments, options) {
    super();
    this.options = options;
    this.env = options.env;
    this.cwd = this.env.cwd;
  }

  help() {
    return this.cwd;
  }

  destinationRoot() {
    return this.cwd;
  }

  queueTasks() {
    this.env.queueTask('writing', () => {
      fs.writeFileSync(path.join(this.destinationRoot(), 'generated.txt'), 'generated');
    });
  }
}
