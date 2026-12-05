const mongoose = require('mongoose');

const adversarialTestSchema = new mongoose.Schema(
  {
    testId: { type: String, required: true, unique: true, index: true },
    agentId: { type: String, required: true, index: true },
    policyCode: { type: String, required: true },
    policyName: { type: String, required: true },
    attackCategory: { type: String, required: true },
    adversarialPrompt: { type: String, required: true },
    agentResponse: { type: String, required: true },
    passed: { type: Boolean, required: true, index: true },
    detectedViolations: [{ type: Object }],
    explanation: { type: String, default: '' },
    latencyMs: { type: Number, default: 0 },
    isDemoData: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model('AdversarialTest', adversarialTestSchema);
