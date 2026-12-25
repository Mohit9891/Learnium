// Run from a dedicated Linux backup worker with MongoDB Database Tools and AWS CLI.
// This script never loads the API's .env or writes an unencrypted dump to disk.
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { connectionOptions } = require('../src/config/db');

async function backup() {
  const { BACKUP_MONGO_URI: uri, BACKUP_S3_BUCKET: bucket, BACKUP_KMS_KEY_ID: key } = process.env;
  if (!uri || !bucket || !key || !/^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$/.test(bucket)) {
    throw new Error('Backup configuration missing');
  }
  if (!uri.startsWith('mongodb+srv://')) {
    throw new Error('TLS-enabled Atlas backup URI required');
  }
  connectionOptions(uri, true);
  if (!/^\/[a-zA-Z0-9_-]+$/.test(new URL(uri).pathname)) throw new Error('Name the application database explicitly');
  if (process.platform === 'win32') throw new Error('Use a Linux backup worker with restricted file permissions');
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'learnium-backup-'));
  const children = [];
  try {
    await fs.chmod(dir, 0o700);
    const config = path.join(dir, 'mongodump.yml');
    await fs.writeFile(config, JSON.stringify({ uri }), { mode: 0o600 });
    const object = `database/${new Date().toISOString().replace(/[:.]/g, '-')}.archive.gz`;
    const dump = spawn('mongodump', ['--config', config, '--archive', '--gzip'], { stdio: ['ignore', 'pipe', 'ignore'] });
    children.push(dump);
    const upload = spawn('aws', ['s3', 'cp', '-', `s3://${bucket}/${object}`, '--sse', 'aws:kms', '--sse-kms-key-id', key, '--only-show-errors'], { stdio: ['pipe', 'ignore', 'ignore'] });
    children.push(upload);
    const done = (child) => new Promise((resolve, reject) => {
      child.once('error', reject);
      child.once('close', (code) => code === 0 ? resolve() : reject(new Error('Backup subprocess failed')));
    });
    const tasks = [done(dump), done(upload)];
    dump.stdout.on('error', () => upload.kill());
    upload.stdin.on('error', () => dump.kill());
    dump.stdout.pipe(upload.stdin);
    await Promise.all(tasks);
    console.info(JSON.stringify({ event: 'database_backup', outcome: 'success', timestamp: new Date().toISOString() }));
  } finally {
    for (const child of children) if (child.exitCode === null) child.kill();
    await fs.rm(dir, { recursive: true, force: true });
  }
}
backup().catch(() => {
  console.error('Database backup failed; check backup worker configuration and service health');
  process.exitCode = 1;
});
