const { sendEmail } = require('../services/emailService');
const { logEmailActivity } = require('../services/activityService');
const { validateEmailRequest } = require('../validators/emailValidator');

async function sendEmailController(req, res) {
  const validationError = validateEmailRequest(req.body, Boolean(req.get('x-api-key')));

  if (validationError) {
    return res.status(400).json({
      ok: false,
      error: validationError
    });
  }

  try {
    const { email, title, body } = req.body;
    const info = await sendEmail({
      email,
      title,
      body
    });

    await logEmailActivity({
      apiUser: req.apiUser,
      recipient: email.trim(),
      title: title.trim(),
      status: 'sent',
      messageId: info.messageId,
      response: info.response
    });

    return res.json({
      ok: true,
      message: 'Email sent successfully.',
      messageId: info.messageId,
      response: info.response
    });
  } catch (error) {
    console.error('Error sending email:', error);

    if (req.apiUser) {
      const { email, title } = req.body;

      try {
        await logEmailActivity({
          apiUser: req.apiUser,
          recipient: typeof email === 'string' ? email.trim() : 'unknown',
          title: typeof title === 'string' ? title.trim() : 'unknown',
          status: 'failed',
          error: error.message
        });
      } catch (activityError) {
        console.error('Error logging failed email activity:', activityError);
      }
    }

    return res.status(500).json({
      ok: false,
      error: 'Email could not be sent.'
    });
  }
}

module.exports = {
  sendEmailController
};
