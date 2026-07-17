const { generateApiKey, listApiKeys } = require('../services/apiKeyService');

async function createApiKeyController(req, res) {
  const { name, email, organization } = req.body;

  if (typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({
      ok: false,
      error: 'Name is required.'
    });
  }

  if (typeof organization !== 'string' || organization.trim() === '') {
    return res.status(400).json({
      ok: false,
      error: 'Organization is required.'
    });
  }

  try {
    const result = await generateApiKey({
      name,
      email,
      organization
    });

    return res.status(201).json({
      ok: true,
      message: 'API key created. Save this key now; it will not be shown again.',
      ...result
    });
  } catch (error) {
    console.error('Error creating API key:', error);

    return res.status(500).json({
      ok: false,
      error: 'API key could not be created.'
    });
  }
}

async function listApiKeysController(req, res) {
  try {
    const apiKeys = await listApiKeys();

    return res.json({
      ok: true,
      apiKeys
    });
  } catch (error) {
    console.error('Error listing API keys:', error);

    return res.status(500).json({
      ok: false,
      error: 'API keys could not be listed.'
    });
  }
}

module.exports = {
  createApiKeyController,
  listApiKeysController
};
