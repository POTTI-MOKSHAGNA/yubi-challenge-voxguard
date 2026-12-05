const mongoose = require('mongoose');

const voiceAgentSchema = new mongoose.Schema(
  {
    agentId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    domain: { type: String, default: 'Retail Lending' },
    version: { type: String, default: 'v2.4.0' },
    status: { type: String, enum: ['ACTIVE', 'PAUSED', 'DEPRECATED'], default: 'ACTIVE' },
    assignedPolicies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Policy' }]
  },
  { timestamps: true }
);

module.exports = mongoose.model('VoiceAgent', voiceAgentSchema);
