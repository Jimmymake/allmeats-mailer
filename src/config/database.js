const mongoose = require('mongoose');
const { mongoUri, mongoDbName } = require('./env');

async function connectDatabase() {
  await mongoose.connect(mongoUri, { dbName: mongoDbName });
  console.log(`MongoDB connected to database: ${mongoDbName}`);
}

module.exports = {
  connectDatabase
};
