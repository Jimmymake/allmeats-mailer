'use strict';

require('dotenv').config();

const nodemailer = require('nodemailer');

const REQUIRED_ENV = [
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_USER',
  'SMTP_PASS',
  'MAIL_FROM'
];

function getEmailConfiguration() {
  const missing = REQUIRED_ENV.filter((name) => !process.env[name]?.trim());

  if (missing.length > 0) {
    throw new Error(`Missing email environment variables: ${missing.join(', ')}`);
  }

  const port = Number(process.env.SMTP_PORT);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('SMTP_PORT must be a valid port number.');
  }

  return {
    smtp: {
      host: process.env.SMTP_HOST.trim(),
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER.trim(),
        pass: process.env.SMTP_PASS
      }
    },
    from: process.env.MAIL_FROM.trim(),
    fromName: process.env.MAIL_FROM_NAME?.trim() || ''
  };
}

function requireText(value, fieldName) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new TypeError(`${fieldName} is required.`);
  }

  return value.trim();
}

function stripHtml(value) {
  return value
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isHtml(value) {
  return /<\/?[a-z][\s\S]*>/i.test(value);
}

async function sendEmail({ email, title, body } = {}) {
  const recipient = requireText(email, 'email');
  const subject = requireText(title, 'title');
  const message = requireText(body, 'body');
  const config = getEmailConfiguration();
  const containsHtml = isHtml(message);
  const transporter = nodemailer.createTransport(config.smtp);

  const info = await transporter.sendMail({
    from: config.fromName
      ? { name: config.fromName, address: config.from }
      : config.from,
    to: recipient,
    subject,
    text: containsHtml ? stripHtml(message) : message,
    html: containsHtml ? message : undefined
  });

  return {
    ok: true,
    message: 'Email sent successfully.',
    messageId: info.messageId,
    response: info.response
  };
}

module.exports = { sendEmail };
