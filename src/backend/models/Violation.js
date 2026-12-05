const mongoose = require('mongoose');

const violationSchema = new mongoose.Schema(
  {
    violationId: { type: String, required: true, unique: true, index: true },
    callId: { type: String, required: true, index: true },
    transcriptRef: { type: mongoose.Schema.Types.ObjectId, ref: 'CallTranscript' },
    agentId: { type: String, required: true, index: true },
    policyCode: { type: String, required: true, index: true },
    policyName: { type: String, required: true },
    category: { type: String, required: true, index: true },
    severity: { type: String, enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'], required: true, index: true },
    evidence: { type: String, required: true },
    turnIndex: { type: Number, default: -1 },
    explanation: { type: String, required: true },
    confidenceScore: { type: Number, min: 0, max: 1, required: true },
    confidenceLabel: { type: String, default: 'Heuristic / LLM Estimate (Not Calibrated)' },
    detectionMethod: { type: String, enum: ['DETERMINISTIC', 'AI_CONTEXTUAL', 'HYBRID'], required: true },
    recommendedAction: { type: String, required: true },
    reviewStatus: {
      type: String,
      enum: ['OPEN', 'UNDER_REVIEW', 'CONFIRMED', 'DISMISSED', 'REMEDIATED'],
      default: 'OPEN',
      index: true
    },
    reviewedBy: { type: String, default: null },
    reviewNotes: { type: String, default: '' },
    isDemoData: { type: Boolean, default: false, index: true }
  },
  { timestamps: true }
);

violationSchema.index({ severity: 1, createdAt: -1 });
violationSchema.index({ agentId: 1, severity: 1 });

module.exports = mongoose.model('Violation', violationSchema);
