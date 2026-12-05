// Email transport configuration — used by auth controllers
// Relies on environment variables for credentials (never hard‑coded).

const nodemailer = require('nodemailer');

// Create reusable transporter object using SMTP transport
let transporter;

// Gmail app passwords are shown as 4 groups of 4 (e.g. "abcd efgh ijkl mnop")
// but SMTP expects the 16 characters with no spaces.
const SMTP_PASS = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587', 10);
const SMTP_SECURE = String(process.env.SMTP_SECURE || 'false').toLowerCase() === 'true';

if (process.env.SMTP_HOST && process.env.SMTP_USER && SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_SECURE, // true for 465, false for 587 (STARTTLS)
    auth: {
      user: process.env.SMTP_USER,
      pass: SMTP_PASS,
    },
  });
} else {
  // Development fallback — log instead of sending
  transporter = {
    sendMail: async (data) => {
      console.log('=== EMAIL WOULD BE SENT ===');
      console.log('To:', data.to);
      console.log('Subject:', data.subject);
      console.log('HTML:', data.html);
      console.log('=== END EMAIL ===');
      return { message: 'Preview disabled for brewing' };
    },
  };
}

// Export a simple sendMail helper
module.exports = {
  sendMail: async (options) => {
    if (!transporter) {
      throw new Error('Email transporter not configured. Set SMTP_ env vars.');
    }
    try {
      const info = await transporter.sendMail({
        from: `"Learnium" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      });
      console.log('✅ Email sent: %s', info.messageId);
      return info;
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