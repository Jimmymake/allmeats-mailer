const crypto = require('crypto');
const ApiKey = require('../models/ApiKey');

function hashApiKey(apiKey) {
  return crypto.createHash('sha256').update(apiKey).digest('hex');
}

async function generateApiKey({ name, email, organization }) {
  const apiKey = `mail_${crypto.randomBytes(32).toString('hex')}`;

  const record = await ApiKey.create({
    name: name.trim(),
    email: typeof email === 'string' && email.trim() ? email.trim() : null,
    organization: organization.trim(),
    keyHash: hashApiKey(apiKey)
  });

  return {
    apiKey,
    user: {
      id: record.id,
      name: record.name,
      email: record.email,
      organization: record.organization,
      createdAt: record.createdAt
    }
  };
}

async function listApiKeys() {
  const records = await ApiKey.find()
    .select('-keyHash')
    .sort({ createdAt: -1 })
    .lean();

  return records.map((record) => ({
    id: record._id.toString(),
    name: record.name,
    email: record.email,
    organization: record.organization || 'Unassigned',
    emailCount: record.emailCount || 0,
    lastUsedAt: record.lastUsedAt,
    createdAt: record.createdAt
  }));
}

async function verifyApiKey(apiKey) {
  if (typeof apiKey !== 'string' || apiKey.trim() === '') {
    return null;
  }

  const record = await ApiKey.findOneAndUpdate(
    { keyHash: hashApiKey(apiKey.trim()) },
    { lastUsedAt: new Date() },
    { returnDocument: 'after' }
  );

  if (!record) {
    return null;
  }

  return {
    id: record.id,
    name: record.name,
    email: record.email,
    organization: record.organization || 'Unassigned'
  };
}

module.exports = {
  generateApiKey,
  listApiKeys,
  verifyApiKey
};
