// Send a test email through whatever provider is configured in backend/.env.
//
//   node scripts/test-email.js                 -> sends to MAIL_FROM_EMAIL/SMTP_USER
//   node scripts/test-email.js someone@x.com   -> sends to that address
//
// Provider priority: BREVO_API_KEY -> RESEND_API_KEY -> SMTP_*.
require('dotenv').config();
const { sendMail } = require('../src/config/email');

const to = process.argv[2] || process.env.MAIL_FROM_EMAIL || process.env.SMTP_USER;
if (!to) {
  console.error('Usage: node scripts/test-email.js you@example.com');
  process.exit(1);
}

const provider = process.env.BREVO_API_KEY
  ? 'Brevo API'
  : process.env.RESEND_API_KEY
    ? 'Resend API'
    : process.env.SMTP_HOST
      ? `SMTP (${process.env.SMTP_HOST}:${process.env.SMTP_PORT || 587})`
      : 'none (will only log)';

console.log(`Sending test email to ${to} via ${provider} ...`);

sendMail({
  to,
  subject: 'Learnium email test',
  text: 'If you can read this, Learnium can send password-reset emails.',
  html: '<p>If you can read this, <strong>Learnium can send password-reset emails.</strong></p>',
})
  .then((info) => {
    console.log('Done:', JSON.stringify(info));
    process.exit(0);
  })
  .catch((err) => {
    console.error('Failed:', err.message);
    process.exit(1);
  });
