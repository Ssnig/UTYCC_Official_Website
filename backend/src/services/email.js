import nodemailer from 'nodemailer';
import { config } from '../config.js';
import { escapeHtml } from '../utils/validate.js';

let transporter = null;
if (config.smtp.host && config.smtp.user) {
  transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure,
    auth: { user: config.smtp.user, pass: config.smtp.pass },
  });
} else {
  console.warn('[email] SMTP not configured — emails will be logged to console only.');
}

async function sendMail({ to, subject, html }) {
  if (!to) return { skipped: true };
  if (!transporter) {
    console.log(`[email:dry-run] To: ${to} | Subject: ${subject}`);
    return { dryRun: true };
  }
  return transporter.sendMail({ from: config.smtp.from, to, subject, html });
}

const layout = (title, body) => `
<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
  <div style="background:#1e3a8a;color:#fff;padding:16px 24px;font-size:18px;font-weight:bold">UTYCC</div>
  <div style="padding:24px;color:#333;line-height:1.6">
    <h2 style="color:#0350a3;margin-top:0">${escapeHtml(title)}</h2>
    ${body}
  </div>
  <div style="background:#f4f4f4;padding:12px 24px;font-size:12px;color:#666">
    University of Technology - Yatanarpon Cyber City
  </div>
</div>`;

function nl2brEscaped(text) {
  return escapeHtml(text || '').replace(/\r?\n/g, '<br>');
}

export async function sendWelcomeEmail(name, email) {
  const safeName = escapeHtml(name || 'Student');
  return sendMail({
    to: email,
    subject: 'Welcome to UTYCC',
    html: layout('Welcome to UTYCC!', `
      <p>Dear ${safeName},</p>
      <p>Your application to the University of Technology - Yatanarpon Cyber City has been <strong>approved</strong>.</p>
      <p>We are delighted to welcome you to our academic community. Please check the website regularly for further announcements regarding registration and orientation.</p>
      <p>Best regards,<br>UTYCC Student Affairs</p>`),
  });
}

export async function sendRejectionEmail(name, email) {
  const safeName = escapeHtml(name || 'Applicant');
  return sendMail({
    to: email,
    subject: 'Regarding Your Application to UTYCC',
    html: layout('Application Update', `
      <p>Dear ${safeName},</p>
      <p>Thank you for your interest in the University of Technology - Yatanarpon Cyber City.</p>
      <p>After careful review, we regret to inform you that your application was not approved at this time. We encourage you to reach out to our student affairs office for more information.</p>
      <p>Best regards,<br>UTYCC Student Affairs</p>`),
  });
}

export async function sendSupportReplyEmail(name, email, subject, replyMessage, originalMessage) {
  const safeName = escapeHtml(name || 'User');
  return sendMail({
    to: email,
    subject: subject || 'Re: Your feedback to UTYCC',
    html: layout('Reply to Your Feedback', `
      <p>Dear ${safeName},</p>
      <p>${nl2brEscaped(replyMessage)}</p>
      <hr style="border:none;border-top:1px solid #ddd;margin:16px 0">
      <p style="color:#666;font-size:13px"><strong>Your original message:</strong><br>${nl2brEscaped(originalMessage)}</p>
      <p>Best regards,<br>UTYCC Student Affairs</p>`),
  });
}
