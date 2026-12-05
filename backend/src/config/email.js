// Email transport configuration — used by auth controllers.
//
// Render's FREE web services block outbound traffic on SMTP ports 25/465/587,
// so Gmail SMTP hangs there. To work on the free tier we support HTTPS email
// APIs first (Brevo or Resend), and only fall back to SMTP for local/dev.
//
// Provider priority:
//   1. BREVO_API_KEY  -> https://api.brevo.com/v3/smtp/email
//   2. RESEND_API_KEY -> https://api.resend.com/emails
//   3. SMTP_* vars    -> nodemailer (local dev / paid Render)
//   4. none           -> logs the email instead of sending

const nodemailer = require('nodemailer');
const https = require('https');

const FROM_NAME = process.env.MAIL_FROM_NAME || 'Learnium';
const FROM_EMAIL = (
  process.env.MAIL_FROM_EMAIL ||
  process.env.SMTP_FROM ||
  process.env.SMTP_USER ||
  ''
).trim();

// Gmail app passwords are shown as 4 groups of 4 ("abcd efgh ijkl mnop")
// but SMTP expects the 16 characters with no spaces.
const SMTP_PASS = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587', 10);
const SMTP_SECURE = String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true';

let smtpTransporter = null;
if (process.env.SMTP_HOST && process.env.SMTP_USER && SMTP_PASS) {
  smtpTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_SECURE, // true for 465, false for 587 (STARTTLS)
    auth: {
      user: process.env.SMTP_USER,
      pass: SMTP_PASS,
    },
    // Never let a blocked/unreachable SMTP port hang the request.
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

// Minimal JSON POST helper (no extra dependency, works on any Node version).
function postJson(urlString, headers, payload) {
  return new Promise((resolve, reject) => {
    const url = new URL(urlString);
    const body = JSON.stringify(payload);
    const req = https.request(
      {
        hostname: url.hostname,
        path: url.pathname + url.search,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
          ...headers,
        },
        timeout: 15000,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
          let parsed = {};
          try { parsed = data ? JSON.parse(data) : {}; } catch { parsed = { raw: data }; }
          if (res.statusCode >= 200 && res.statusCode < 300) return resolve(parsed);
          const detail = parsed.message || parsed.error || data;
          return reject(new Error(`HTTP ${res.statusCode}: ${detail}`));
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error('Email API request timed out')));
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function sendViaBrevo({ to, subject, html, text }) {
  const info = await postJson(
    'https://api.brevo.com/v3/smtp/email',
    { 'api-key': process.env.BREVO_API_KEY, Accept: 'application/json' },
    {
      sender: { name: FROM_NAME, email: process.env.MAIL_FROM_EMAIL || FROM_EMAIL },
      to: [{ email: to }],
      subject,
      htmlContent: html,
      textContent: text,
    }
  );
  console.log('✅ Email sent via Brevo: %s', info.messageId || '(no id)');
  return info;
}

async function sendViaResend({ to, subject, html, text }) {
  const from = process.env.MAIL_FROM || `Learnium <onboarding@resend.dev>`;
  const info = await postJson(
    'https://api.resend.com/emails',
    { Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
    { from, to, subject, html, text }
  );
  console.log('✅ Email sent via Resend: %s', info.id || '(no id)');
  return info;
}

async function sendViaSmtp({ to, subject, html, text }) {
  const info = await smtpTransporter.sendMail({
    from: `"${FROM_NAME}" <${FROM_EMAIL || process.env.SMTP_USER}>`,
    to,
    subject,
    html,
    text,
  });
  console.log('✅ Email sent via SMTP: %s', info.messageId);
  return info;
}

// Export a simple sendMail helper
module.exports = {
  sendMail: async (options) => {
    const { to, subject, html, text } = options;
    try {
      if (process.env.BREVO_API_KEY) return await sendViaBrevo({ to, subject, html, text });
      if (process.env.RESEND_API_KEY) return await sendViaResend({ to, subject, html, text });
      if (smtpTransporter) return await sendViaSmtp({ to, subject, html, text });

      // Last-resort fallback (no provider configured): log instead of sending.
      console.log('=== EMAIL WOULD BE SENT (no email provider configured) ===');
      console.log('To:', to);
      console.log('Subject:', subject);
      console.log('Text:', text);
      console.log('=== END EMAIL ===');
      return { message: 'Preview only — no email provider configured' };
    } catch (err) {
      console.error('❌ Email send failed:', err.message);
      throw err;
    }
  },

  // Helper: generate the password reset email content
  getResetPasswordEmail: (resetUrl, userName) => ({
    subject: 'Reset your Learnium password',
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4a5568;">Reset your password</h2>
        <p style="color: #4a5568;">Hello ${userName || 'there'},</p>
        <p style="color: #4a5568;">
          Someone (or just you) requested a password reset for your Learnium account.
        </p>
        <p style="color: #4a5568;">
          Click the button below to choose a new password:
        </p>
        <div style="margin: 30px 0; text-align: center;">
          <a href="${resetUrl}" style="background: #3182ce; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6; font-weight: bold;">
            Reset Password
          </a>
        </div>
        <p style="color: #4a5568;">
          If you didn't request this, you can safely ignore this email. The link will expire in 1 hour.
        </p>
        <p style="color: #7f8c8d; font-size: 0.85em;">— The Learnium Team</p>
      </div>
    `,
    text: `
      Reset your password

      Hello ${userName || 'there'},

      Someone (or just you) requested a password reset for your Learnium account.

      Click the link below to choose a new password:
      ${resetUrl}

      If you didn't request this, you can safely ignore this email. The link will expire in 1 hour.

      — The Learnium Team
    `,
  }),
};
