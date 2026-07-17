function isValidEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validateEmailRequest(payload, hasApiKeyHeader = false) {
  if (!payload || typeof payload !== 'object') {
    return 'Request body is required.';
  }

  if (!hasApiKeyHeader && (typeof payload.apiKey !== 'string' || payload.apiKey.trim() === '')) {
    return 'API key is required.';
  }

  if (!isValidEmail(payload.email)) {
    return 'A valid email is required.';
  }

  if (typeof payload.title !== 'string' || payload.title.trim() === '') {
    return 'Title is required.';
  }

  if (typeof payload.body !== 'string' || payload.body.trim() === '') {
    return 'Body is required.';
  }

  return null;
}

module.exports = {
  validateEmailRequest
};
