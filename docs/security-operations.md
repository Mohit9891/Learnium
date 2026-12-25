# Security rollout and operator setup

## CSP rollout

`frontend/vercel.json` starts in **Report-Only** mode. Scripts are limited to same-origin assets, the Google GIS loader, and hashes for the two reviewed inline scripts in `index.html`. No inline event handlers or eval are allowed. Inline styles remain allowed because React progress/timer components and GIS use them. Google profile images are allowed from `lh3.googleusercontent.com`; other network sources are limited to Learnium, the named Render API, GIS and Google Fonts.

Reports go to `/api/security/csp-report`. Logs retain directive and blocked origin only, never the page URL, query, script sample or credentials. Reports are unauthenticated diagnostic data, not trusted security evidence.

After deploying, test email login, Google popup, reload/session restore, logout, admin CSV import, quizzes and fonts on desktop/mobile. Inspect console and `csp_violation` logs, resolve legitimate violations with narrow sources, then change the header name to `Content-Security-Policy`. Run `node scripts/check-csp.cjs` after the frontend build. Recalculate hashes if inline scripts change. Do not enforce before live Google testing.

## Admin identity and auditing

- Set `ADMIN_EMAILS` only in Render's secret environment. There are no default administrators.
- Admin email/password login is refused. Admin APIs require a server-issued Google session, a current database admin role, a linked Google identity and current allowlist membership. Existing sessions must reauthenticate with Google.
- **Google sign-in does not prove MFA.** Require 2-Step Verification for every admin Google account. For centrally enforceable MFA, use a managed Google Workspace organization with enforced 2SV/security keys; ordinary GIS tokens do not attest which second factor was used. Application-enforced TOTP/WebAuthn is not implemented here.
- Admin mutation outcomes (including imports, deletes and role changes) are JSON `admin_action` logs. Operator CLI role grants emit `admin_role_change`. Configure a Render log drain to restricted, append-only retention storage and alerts. Console logs alone are not a durable audit archive.

## Atlas: account-side changes required

1. Create separate development and production database users. Use a password-manager-generated unique password (at least 32 random characters). API user: `readWrite` on **only the Learnium application database**, not `atlasAdmin`, `root`, or `readWriteAnyDatabase`.
2. Copy the Render service's documented outbound IP ranges from its dashboard. Add those ranges in Atlas Network Access, plus the backup worker's fixed egress. Verify connectivity, then remove `0.0.0.0/0` and `::/0`. Use temporary expiring entries for operator access. Do not guess IP ranges or use DNS ingress addresses.
3. Put the new URI into Render `MONGO_URI`, deploy, verify `/api/health` and a database-backed catalogue request, then revoke the old database credential. Driver TLS is required in production; insecure URI overrides are refused.
4. Development uses a separate local/test database, Google OAuth client, JWT secret and email sandbox. Never point local tests or seed scripts at production. Preview deployments must use development credentials and are not production CORS origins.

## Scheduled backups

`node backend/scripts/backup-database.js` is a worker entry point, **not an enabled schedule**. Provision a dedicated Linux scheduled worker with current MongoDB Database Tools and AWS CLI, fixed outbound IP, and alerting. Schedule daily (for example `0 2 * * *` in UTC) and alert when no successful backup arrives within 26 hours.

Worker secret/config variables: `BACKUP_MONGO_URI` (separate read-only user scoped to the application DB), `BACKUP_S3_BUCKET`, `BACKUP_KMS_KEY_ID`; use a short-lived AWS workload role rather than long-lived AWS keys. The URI must explicitly name the application database. Give the worker only required S3 upload and KMS encryption permissions. Configure bucket Block Public Access, TLS-only access, required SSE-KMS, versioning, retention/lifecycle (e.g. 30 daily copies), and restricted restore access.

The worker streams a gzip MongoDB archive directly to SSE-KMS storage; it uses a private temporary mongodump config so the URI is not a command-line argument. Only successful exit of both tools counts as a backup. Failed uploads can leave partial objects: restore only backups with successful job records. Logical dumps during concurrent writes are not point-in-time snapshots. Choose a quiet/maintenance window, or enable Atlas managed snapshots when consistency/PITR is required. Test restoration monthly into an isolated database, verify counts and representative records, and record the result. Never test restores over production.

## Secrets

Environment files, database archives and private keys are ignored by Git. `node scripts/check-secrets.cjs` checks tracked files for common credential patterns without printing values; this is not a comprehensive historical leak audit. CI also runs Gitleaks against Git history. Enable GitHub secret scanning/push protection where available.

If a credential is exposed, revoke/rotate it **at its provider immediately**, update the deployment secret store, deploy and verify, then clean Git history/logs as needed. Deleting a file does not revoke a credential. Rotate JWT signing keys to invalidate existing sessions; rotate Atlas, Brevo and Google secrets independently. Public Google client IDs and public API URLs are not secrets. Never put server credentials in `VITE_*` variables.

Atlas policy changes, Google-account MFA enforcement, external log retention, backup provisioning and provider rotations require account-owner access; repository changes do not apply them automatically.
