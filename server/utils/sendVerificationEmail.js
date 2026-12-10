const nodemailer = require('nodemailer');

const sendMail = async ({ to, subject, html, fallbackLabel, fallbackUrl }) => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!SMTP_USER || !SMTP_PASS) {
    console.log(`[${fallbackLabel}] ${to} -> ${fallbackUrl}`);
    return { sent: false };
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST || 'smtp.gmail.com',
    port: Number(SMTP_PORT || 587),
    secure: false,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: `"NexusFlow CRM" <${SMTP_USER}>`,
    to,
    subject,
    html,
  });

  return { sent: true, provider: 'smtp' };
};

const buildEmailTemplate = ({ heading, body, ctaText, ctaUrl, footer }) => `
  <div style="font-family: sans-serif; line-height: 1.5; max-width: 520px;">
    <h2>${heading}</h2>
    <p>${body}</p>
    <p>
      <a href="${ctaUrl}" style="display:inline-block;padding:10px 18px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:6px;">
        ${ctaText}
      </a>
    </p>
    <p style="color:#64748b;font-size:12px;">${footer}</p>
  </div>
`;

const sendVerificationEmail = ({ to, name, verifyUrl }) =>
  sendMail({
    to,
    subject: 'Verify your NexusFlow CRM account',
    fallbackLabel: 'Email Verification Fallback',
    fallbackUrl: verifyUrl,
    html: buildEmailTemplate({
      heading: `Welcome to NexusFlow CRM, ${name}!`,
      body: 'Please verify your email address by clicking the button below:',
      ctaText: 'Verify Email',
      ctaUrl: verifyUrl,
      footer: 'If you did not create this account, you can safely ignore this email.',
    }),
  });

const sendPasswordResetEmail = ({ to, name, resetUrl }) =>
  sendMail({
    to,
    subject: 'Reset your NexusFlow CRM password',
    fallbackLabel: 'Password Reset Fallback',
    fallbackUrl: resetUrl,
    html: buildEmailTemplate({
      heading: `Password Reset Request, ${name}`,
      body: 'Click the button below to set a new password. This link is valid for 15 minutes:',
      ctaText: 'Reset Password',
      ctaUrl: resetUrl,
      footer: 'If you did not request a password reset, you can safely ignore this email.',
    }),
  });

module.exports = { sendVerificationEmail, sendPasswordResetEmail };
