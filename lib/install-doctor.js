import process from 'node:process';

if (process.env.YO_DOCTOR_DISABLE !== '1') {
  const {default: doctor} = await import('yeoman-doctor');
  const {bootstrap} = await import('global-agent');
  doctor();
  bootstrap();
}
