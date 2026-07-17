require('dotenv').config();

const app = require('./src/app');
const { port } = require('./src/config/env');
const { connectDatabase } = require('./src/config/database');

async function startServer() {
  try {
    await connectDatabase();

    app.listen(port, () => {
      console.log(`Email API running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
