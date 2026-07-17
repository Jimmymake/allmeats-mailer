const express = require('express');
const { listActivitiesController } = require('../controllers/activityController');
const { adminAuth } = require('../middleware/adminAuth');

const router = express.Router();

router.get('/', adminAuth, listActivitiesController);

module.exports = router;
