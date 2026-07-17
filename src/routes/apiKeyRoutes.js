const express = require('express');
const { createApiKeyController, listApiKeysController } = require('../controllers/apiKeyController');
const { adminAuth } = require('../middleware/adminAuth');

const router = express.Router();

router.get('/', adminAuth, listApiKeysController);
router.post('/', adminAuth, createApiKeyController);

module.exports = router;
