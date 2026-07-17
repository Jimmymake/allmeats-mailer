const { listEmailActivities } = require('../services/activityService');

async function listActivitiesController(req, res) {
  try {
    const activities = await listEmailActivities({
      apiKeyId: req.query.apiKeyId,
      organization: req.query.organization,
      limit: req.query.limit
    });

    return res.json({
      ok: true,
      activities
    });
  } catch (error) {
    console.error('Error listing activities:', error);

    return res.status(500).json({
      ok: false,
      error: 'Activities could not be listed.'
    });
  }
}

module.exports = {
  listActivitiesController
};
