import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync, readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [environment, action] = process.argv.slice(2);
assert(['preview', 'production'].includes(environment) && (!action || action === '--deploy') && process.argv.length <= 4,
 'Usage: node scripts/deploy-reminder-scheduler.mjs <preview|production> [--deploy]');
const live = action === '--deploy';
const configPath = environment === 'production'
 ? 'release/wrangler.reminder-scheduler-production.json'
 : 'development/wrangler.reminder-scheduler-preview.json';
const config = JSON.parse(readFileSync(resolve(root, configPath), 'utf8'));
const worker = environment === 'production' ? 'opencourts-push-production' : 'opencourts-push-dev';
assert.equal(config.name, worker);
assert.equal(config.keep_vars, true);
assert.equal(config.vars, undefined, 'Preserve live variables rather than copying dashboard settings into source');
assert.equal(config.main, '../functions/reminder-scheduler-worker.ts');
assert.equal(config.d1_databases[0].database_id, environment === 'production'
 ? '56c414b7-aca5-429b-acfa-b9e8e87b052b' : 'cae4849c-3e99-4945-9d70-bef7b48707ce');
const git = (...args) => execFileSync('git', args, {cwd: root, encoding: 'utf8'}).trim();
const revision = git('rev-parse', 'HEAD');
if (live) {
 assert.equal(git('status', '--porcelain'), '', 'Live releases require a clean checkout of the reviewed commit');
 if (environment === 'production') assert.equal(process.env.ALLOW_PRODUCTION_REMINDER_DEPLOY, worker,
  'Set ALLOW_PRODUCTION_REMINDER_DEPLOY=opencourts-push-production only for an authorized Production release');
}
const cli = resolve(root, 'node_modules/.bin/wrangler');
const run = (program, args) => execFileSync(program, args, {cwd: root, stdio: 'inherit'});
const output = mkdtempSync(resolve(tmpdir(), 'opencourts-reminder-bundle-'));
run(cli, ['deploy', '--dry-run', '--config', configPath, '--outdir', output]);
const artifact = resolve(output, 'reminder-scheduler-worker.js');
run(process.execPath, ['scripts/verify-reminder-scheduler.mjs', artifact]);
console.log(`Verified ${environment} scheduler bundle from ${revision}: ${artifact}`);
if (live) {
 // Upload exactly the artifact just exercised. Rebuilding from a different
 // entry/checkout after validation caused the original false-positive release.
 run(cli, ['deploy', artifact, '--no-bundle', '--keep-vars', '--config', configPath,
  '--message', `Restore reminder generation; verified bundle; source ${revision}`]);
}
