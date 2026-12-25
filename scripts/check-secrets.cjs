// Deliberately print only file names/rule names, never matched credentials.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
const rules = [
  ['private-key', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ['database-credential', /mongodb(?:\+srv)?:\/\/[^\s:/]+:[^\s@<>]+@/i],
  ['google-client-secret', /GOCSPX-[a-zA-Z0-9_-]{20,}/],
  ['brevo-api-key', /xkeysib-[a-f0-9]{32,}/i],
  ['aws-access-key', /AKIA[0-9A-Z]{16}/],
  ['resend-api-key', /\bre_[a-zA-Z0-9]{30,}/],
];
let failed = false;
for (const file of files) {
  if (/\.(png|jpg|jpeg|gif|webp|ico|woff2?|pdf|zip)$/i.test(file) || !fs.existsSync(file)) continue;
  if (/(^|\/)\.env(?:\.|$)/.test(file) && !['backend/.env.example', 'frontend/.env.production'].includes(file)) {
    console.error(`${file}: tracked environment file`); failed = true;
  }
  const text = fs.readFileSync(file, 'utf8');
  // Example env files must contain placeholders, not credentials.
  for (const [rule, pattern] of rules) if (pattern.test(text)) {
    console.error(`${file}: ${rule}`); failed = true;
  }
  if (file === 'frontend/.env.production') {
    const allowed = new Set(['VITE_API_BASE_URL', 'VITE_GOOGLE_CLIENT_ID']);
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z_]+)\s*=/);
      if (match && !allowed.has(match[1])) { console.error(`${file}: unapproved public environment variable`); failed = true; }
    }
  }
}
if (failed) process.exitCode = 1;
else console.log('Tracked-file credential-pattern check passed');
