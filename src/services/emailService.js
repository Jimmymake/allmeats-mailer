const nodemailer = require('nodemailer');
const { mailFrom, mailFromName, smtp } = require('../config/env');

const transporter = nodemailer.createTransport({
  host: smtp.host,
  port: smtp.port,
  secure: smtp.secure,
  auth: {
    user: smtp.user,
    pass: smtp.pass
  }
});

function stripHtml(value) {
  return value
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function looksLikeHtml(value) {
  return /<\/?[a-z][\s\S]*>/i.test(value);
}

function formatFromAddress() {
  if (!mailFromName.trim()) {
    return mailFrom;
  }

  return {
    name: mailFromName.trim(),
    address: mailFrom
  };
}

function sendEmail({ email, title, body }) {
  const trimmedBody = body.trim();
  const isHtml = looksLikeHtml(trimmedBody);

  return transporter.sendMail({
    from: formatFromAddress(),
    to: email.trim(),
    subject: title.trim(),
    text: isHtml ? stripHtml(trimmedBody) : trimmedBody,
    html: isHtml ? trimmedBody : undefined
  });
}

module.exports = {
  sendEmail
};
