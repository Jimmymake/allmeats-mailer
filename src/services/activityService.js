const ApiKey = require('../models/ApiKey');
const EmailActivity = require('../models/EmailActivity');

async function logEmailActivity({ apiUser, recipient, title, status, messageId, response, error }) {
  await EmailActivity.create({
    apiKey: apiUser.id,
    organization: apiUser.organization,
    recipient,
    title,
    status,
    messageId: messageId || null,
    response: response || null,
    error: error || null
  });

  if (status === 'sent') {
    await ApiKey.findByIdAndUpdate(apiUser.id, {
      $inc: { emailCount: 1 }
    });
  }
}

async function listEmailActivities({ apiKeyId, organization, limit = 100 }) {
  const query = {};

  if (apiKeyId) {
    query.apiKey = apiKeyId;
  }

  if (organization) {
    query.organization = organization;
  }

  const records = await EmailActivity.find(query)
    .sort({ createdAt: -1 })
    .limit(Math.min(Number(limit) || 100, 500))
    .lean();

  return records.map((record) => ({
    id: record._id.toString(),
    apiKeyId: record.apiKey.toString(),
    organization: record.organization,
    recipient: record.recipient,
    title: record.title,
    status: record.status,
    messageId: record.messageId,
    response: record.response,
    error: record.error,
    createdAt: record.createdAt
  }));
}

module.exports = {
  logEmailActivity,
  listEmailActivities
};
