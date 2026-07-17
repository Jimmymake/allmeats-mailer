const express = require('express');
const cors = require('cors');
const path = require('path');
const apiKeyRoutes = require('./routes/apiKeyRoutes');
const activityRoutes = require('./routes/activityRoutes');
const emailRoutes = require('./routes/emailRoutes');

const app = express();

app.use(cors());
app.use(express.json());

const publicDir = path.join(__dirname, '../public');

app.get('/admin', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.use('/admin', express.static(publicDir));

app.get('/health', (req, res) => {
  res.json({
    ok: true,
    service: 'email-api'
  });
});

app.use('/api-keys', apiKeyRoutes);
app.use('/activities', activityRoutes);
app.use('/send-email', emailRoutes);

module.exports = app;
