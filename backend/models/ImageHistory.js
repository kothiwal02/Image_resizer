const mongoose = require('mongoose');

const ImageHistorySchema = new mongoose.Schema({
  originalName: {
    type: String,
    required: true,
  },
  originalSize: {
    type: Number, // In Bytes
    required: true,
  },
  optimizedSize: {
    type: Number, // In Bytes
    required: true,
  },
  savedSpacePercentage: {
    type: Number, // Pre-calculated: ((original - optimized) / original) * 100
    required: true,
  },
  dimensions: {
    width: {
      type: Number,
      required: true,
    },
    height: {
      type: Number,
      required: true,
    },
  },
  format: {
    type: String,
    required: true,
  },
  processedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('ImageHistory', ImageHistorySchema);
