import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

/**
 Return the directory from which an npm script was invoked, without overriding
 a script's own directory changes or explicit npm --prefix target.
 */
export function getInvocationCwd() {
  const cwd = process.cwd();
  const {INIT_CWD: initialCwd, npm_package_json: packageJson, npm_lifecycle_event: lifecycleEvent} = process.env;

  if (!lifecycleEvent || !initialCwd || !packageJson || !path.isAbsolute(initialCwd) || !path.isAbsolute(packageJson)) {
    return cwd;
  }

  try {
    const projectRoot = fs.realpathSync(path.dirname(packageJson));
    if (fs.realpathSync(cwd) !== projectRoot) {
      return cwd;
    }

    const directory = fs.realpathSync(initialCwd);
    const relative = path.relative(projectRoot, directory);
    const outsideProject = relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative);
    return outsideProject || !fs.statSync(directory).isDirectory() ? cwd : directory;
  } catch {
    // The original directory may have been removed or be inaccessible.
    return cwd;
  }
}
