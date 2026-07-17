const { adminApiKey } = require('../config/env');

function adminAuth(req, res, next) {
  const apiKey = req.get('x-admin-api-key');

  if (!apiKey || apiKey !== adminApiKey) {
    return res.status(401).json({
      ok: false,
      error: 'A valid admin API key is required.'
    });
  }

  return next();
}

module.exports = {
  adminAuth
};
