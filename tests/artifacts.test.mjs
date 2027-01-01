import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, mkdir, writeFile, readFile, readdir, rm, chmod, access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {chromeProfileArgument, runLighthouse} from '../scripts/lighthouse.mjs';

const clean = resolve('scripts/clean-artifacts.sh');
const prune = resolve('scripts/deploy/prune-release-archives.sh');
const daysAgo = days => new Date(Date.now() - days * 86400000);
const touch = (path, days) => spawnSync('touch', ['-d', daysAgo(days).toISOString(), path]).status === 0 || assert.fail(`touch ${path}`);

test('release archive retention keeps the newest three and always the one just created', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'artifact-archives-'));
    try {
        const names = ['20261001T000000Z-a', '20261002T000000Z-b', '20261003T000000Z-c', '20261004T000000Z-d', '20261005T000000Z-e'].map(name => `${name}.tar.gz`);
        for (const name of names) await writeFile(join(dir, name), 'x');
        await writeFile(join(dir, 'keep.txt'), 'x');
        const run = current => spawnSync('bash', [prune, dir, '3', join(dir, current)], {encoding: 'utf8'});
        assert.equal(run(names[4]).status, 0);
        assert.deepEqual((await readdir(dir)).sort(), [...names.slice(2), 'keep.txt']);
        // An older current archive (clock skew) survives and displaces the oldest other one.
        const newest = '20261006T000000Z-f.tar.gz';
        await writeFile(join(dir, newest), 'x');
        assert.equal(run(names[2]).status, 0);
        assert.deepEqual((await readdir(dir)).sort(), [names[2], names[4], newest, 'keep.txt']);
        assert.notEqual(spawnSync('bash', [prune, dir, '0', join(dir, names[4])]).status, 0);
        assert.equal(spawnSync('bash', [prune, join(dir, 'missing'), '3', 'x.tar.gz']).status, 0);
    } finally { await rm(dir, {recursive: true, force: true}); }
});

test('artifact cleanup removes only old non-archive entries and honours dry run and ci-download', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'artifact-clean-'));
    const env = {...process.env, ARTIFACTS_DIR: dir};
    const run = (...args) => spawnSync('bash', [clean, ...args], {encoding: 'utf8', env});
    try {
        for (const name of ['old-preview', 'ci-download', 'fresh-preview', 'C:\\Users\\ms\\AppData\\Local\\lighthouse.abc123']) {
            await mkdir(join(dir, name, 'nested'), {recursive: true});
            await writeFile(join(dir, name, 'nested', 'file'), 'x');
        }
        await writeFile(join(dir, 'old-report.json'), 'x');
        await writeFile(join(dir, 'old.tar.gz'), 'x');
        for (const name of ['old-preview', 'ci-download', 'old-report.json', 'old.tar.gz', 'C:\\Users\\ms\\AppData\\Local\\lighthouse.abc123']) touch(join(dir, name), 20);
        touch(join(dir, 'fresh-preview'), 13);
        const all = (await readdir(dir)).sort();

        const dry = run('--dry-run');
        assert.equal(dry.status, 0, dry.stderr);
        assert.deepEqual((await readdir(dir)).sort(), all);
        assert.match(dry.stdout, /Would remove .*old-preview/);
        assert.match(dry.stdout, /Dry run: 4 entries/);
        assert.doesNotMatch(dry.stdout, /old\.tar\.gz|fresh-preview/);

        const kept = run('--keep-ci-download');
        assert.equal(kept.status, 0, kept.stderr);
        assert.deepEqual((await readdir(dir)).sort(), ['ci-download', 'fresh-preview', 'old.tar.gz']);

        const final = run();
        assert.equal(final.status, 0, final.stderr);
        assert.deepEqual((await readdir(dir)).sort(), ['fresh-preview', 'old.tar.gz']);

        assert.notEqual(run('--bogus').status, 0);
        assert.notEqual(spawnSync('bash', [clean], {env: {...env, ARTIFACTS_DIR: '/'}}).status, 0);
        assert.equal(spawnSync('bash', [clean], {env: {...env, ARTIFACTS_DIR: join(dir, 'missing')}}).status, 0);
    } finally { await rm(dir, {recursive: true, force: true}); }
});

test('lighthouse wrapper passes a fixed profile and removes it afterwards', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'lighthouse-wrapper-'));
    const profile = join(dir, 'profile');
    const binary = join(dir, 'fake-lighthouse');
    try {
        await writeFile(binary, `#!/bin/sh\nmkdir -p "${profile}/Default"\nprintf '%s\\n' "$@" > "${dir}/args"\nexit 3\n`);
        await chmod(binary, 0o755);
        assert.equal(runLighthouse(['http://localhost:3100/', '--quiet'], {binary, directory: profile}), 3);
        await assert.rejects(access(profile));
        const args = (await readFile(join(dir, 'args'), 'utf8')).trim().split('\n');
        assert.equal(args[0], 'http://localhost:3100/');
        assert.ok(args.includes(`--chrome-flags=${chromeProfileArgument(profile)}`));
        const distribution = process.env.WSL_DISTRO_NAME;
        try {
            process.env.WSL_DISTRO_NAME = 'Test';
            assert.equal(chromeProfileArgument('/tmp/p', () => 'C:\\p'), process.platform === 'linux' ? '--user-data-dir=C:\\p' : '--user-data-dir=/tmp/p');
            delete process.env.WSL_DISTRO_NAME;
            assert.equal(chromeProfileArgument('/tmp/p', () => 'C:\\p'), '--user-data-dir=/tmp/p');
        } finally {
            if (distribution === undefined) delete process.env.WSL_DISTRO_NAME;
            else process.env.WSL_DISTRO_NAME = distribution;
        }
    } finally { await rm(dir, {recursive: true, force: true}); }
});
