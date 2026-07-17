const requiredEnv = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'MAIL_FROM', 'MONGO_URI', 'ADMIN_API_KEY'];
const missingEnv = requiredEnv.filter((key) => !process.env[key]);

if (missingEnv.length > 0) {
  console.error(`Missing required environment variables: ${missingEnv.join(', ')}`);
  process.exit(1);
}

const smtpPort = Number(process.env.SMTP_PORT);

module.exports = {
  port: Number(process.env.PORT || 3000),
  smtp: {
    host: process.env.SMTP_HOST,
    port: smtpPort,
    secure: smtpPort === 465,
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  },
  mailFrom: process.env.MAIL_FROM,
  mailFromName: process.env.MAIL_FROM_NAME || '',
  mongoUri: process.env.MONGO_URI,
  mongoDbName: process.env.MONGO_DB_NAME || 'email_service',
  adminApiKey: process.env.ADMIN_API_KEY
};
