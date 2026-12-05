const mongoose = require('mongoose');

const turnSchema = new mongoose.Schema(
  {
    speaker: { type: String, enum: ['CUSTOMER', 'AI_AGENT', 'SYSTEM'], required: true },
    text: { type: String, required: true },
    timestampOffsetSec: { type: Number, default: 0 }
  },
  { _id: false }
);

const callTranscriptSchema = new mongoose.Schema(
  {
    callId: { type: String, required: true, unique: true, index: true },
    agentId: { type: String, required: true, index: true },
    customerId: { type: String, required: true, index: true },
    callTimestamp: { type: Date, default: Date.now, index: true },
    durationSec: { type: Number, default: 0 },
    turns: { type: [turnSchema], required: true },
    rawTranscript: { type: String, default: '' },
    sourceFormat: { type: String, enum: ['JSON', 'TXT', 'CSV', 'MANUAL', 'SEED'], default: 'MANUAL' },
    processingStatus: {
      type: String,
      enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'],
      default: 'PENDING',
      index: true
    },
    isDemoData: { type: Boolean, default: false, index: true },
    errorMessage: { type: String, default: null }
  },
  { timestamps: true }
);

callTranscriptSchema.index({ agentId: 1, callTimestamp: -1 });
callTranscriptSchema.index({ processingStatus: 1, createdAt: -1 });

module.exports = mongoose.model('CallTranscript', callTranscriptSchema);
