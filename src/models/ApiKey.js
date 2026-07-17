const mongoose = require('mongoose');

const apiKeySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      trim: true,
      default: null
    },
    organization: {
      type: String,
      required: true,
      trim: true
    },
    keyHash: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    lastUsedAt: {
      type: Date,
      default: null
    },
    emailCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('ApiKey', apiKeySchema);
