const express = require('express');
const { sendEmailController } = require('../controllers/emailController');
const { apiKeyAuth } = require('../middleware/apiKeyAuth');

const router = express.Router();

router.post('/', apiKeyAuth, sendEmailController);

module.exports = router;
