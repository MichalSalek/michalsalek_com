// Runs Lighthouse with a fixed, disposable Chrome profile and deletes it afterwards.
// Without this, chrome-launcher leaves a lighthouse.* profile folder behind on every run
// (under WSL it launches Windows Chrome and the folder is never cleaned up).
// Usage: npm run lighthouse -- <url> [lighthouse options]
import {spawnSync, execFileSync} from 'node:child_process';
import {rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export const profileDir = join(tmpdir(), 'michalsalek-lighthouse-profile');

// Windows Chrome started from WSL needs a Windows-style path.
export function chromeProfileArgument(directory, wslpath = path => execFileSync('wslpath', ['-w', path], {encoding: 'utf8'}).trim()) {
    const isWsl = process.platform === 'linux' && Boolean(process.env.WSL_DISTRO_NAME);
    return `--user-data-dir=${isWsl ? wslpath(directory) : directory}`;
}

export function runLighthouse(args, {binary = resolve('node_modules/.bin/lighthouse'), directory = profileDir} = {}) {
    const remove = () => rmSync(directory, {recursive: true, force: true, maxRetries: 5, retryDelay: 250});
    remove();
    try {
        const flags = `--chrome-flags=${chromeProfileArgument(directory)}`;
        const result = spawnSync(binary, [...args, flags], {stdio: 'inherit'});
        return result.status ?? 1;
    } finally {
        try { remove(); } catch (error) { console.warn(`Could not remove ${directory}: ${error.message}`); }
    }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    process.exitCode = runLighthouse(process.argv.slice(2));
}
