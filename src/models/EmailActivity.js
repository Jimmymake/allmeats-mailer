const mongoose = require('mongoose');

const emailActivitySchema = new mongoose.Schema(
  {
    apiKey: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ApiKey',
      required: true,
      index: true
    },
    organization: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    recipient: {
      type: String,
      required: true,
      trim: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    status: {
      type: String,
      enum: ['sent', 'failed'],
      required: true,
      index: true
    },
    messageId: {
      type: String,
      default: null
    },
    response: {
      type: String,
      default: null
    },
    error: {
      type: String,
      default: null
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('EmailActivity', emailActivitySchema);
