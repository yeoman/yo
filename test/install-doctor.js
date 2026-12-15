import process from 'node:process';
import {
  afterEach,
  beforeEach,
  exnode,
  expect,
  it,
} from 'expect-node';

const {default: doctor} = await exnode.mock('yeoman-doctor', {default: exnode.fn()});
const {bootstrap} = await exnode.mock('global-agent', {bootstrap: exnode.fn()});
let originalSetting;

beforeEach(() => {
  originalSetting = process.env.YO_DOCTOR_DISABLE;
});

afterEach(() => {
  if (originalSetting === undefined) {
    delete process.env.YO_DOCTOR_DISABLE;
  } else {
    process.env.YO_DOCTOR_DISABLE = originalSetting;
  }

  exnode.clearAllMocks();
});

it('runs the doctor by default', async () => {
  delete process.env.YO_DOCTOR_DISABLE;
  await import('../lib/install-doctor.js?default');
  expect(doctor).toHaveBeenCalledTimes(1);
  expect(bootstrap).toHaveBeenCalledTimes(1);
});

it('skips the doctor when explicitly disabled', async () => {
  process.env.YO_DOCTOR_DISABLE = '1';
  await import('../lib/install-doctor.js?disabled');
  expect(doctor).not.toHaveBeenCalled();
  expect(bootstrap).not.toHaveBeenCalled();
});
