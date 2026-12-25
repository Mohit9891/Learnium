const fs = require('node:fs');
const crypto = require('node:crypto');
const config = JSON.parse(fs.readFileSync('frontend/vercel.json', 'utf8'));
const policy = config.headers.flatMap((h) => h.headers).find((h) => h.key.startsWith('Content-Security-Policy')).value;
const files = fs.readdirSync('frontend/dist', { recursive: true }).filter((file) => file.endsWith('.html'));
for (const file of files) {
  const html = fs.readFileSync(`frontend/dist/${file}`, 'utf8');
  for (const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    if (!match[1].trim()) continue;
    const hash = `sha256-${crypto.createHash('sha256').update(match[1].replace(/\r\n/g, '\n')).digest('base64')}`;
    if (!policy.includes(`'${hash}'`)) throw new Error(`Built inline script is missing its CSP hash: ${file}`);
  }
}
if (!policy.includes("object-src 'none'") || !policy.includes("script-src-attr 'none'")) throw new Error('CSP restrictions missing');
console.log('Built inline scripts match CSP hashes');
