const { verifyApiKey } = require('../services/apiKeyService');

async function apiKeyAuth(req, res, next) {
  const apiKey = req.body?.apiKey || req.get('x-api-key');

  let user;
  try {
    user = await verifyApiKey(apiKey);
  } catch (error) {
    console.error('Error verifying API key:', error);

    return res.status(500).json({
      ok: false,
      error: 'API key could not be verified.'
    });
  }

  if (!user) {
    return res.status(401).json({
      ok: false,
      error: 'A valid API key is required.'
    });
  }

  req.apiUser = user;
  return next();
}

module.exports = {
  apiKeyAuth
};
