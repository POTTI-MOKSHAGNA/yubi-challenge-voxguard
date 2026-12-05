const mongoose = require('mongoose');

const policySchema = new mongoose.Schema(
  {
    policyCode: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: [
        'Privacy Protection',
        'Financial Accuracy',
        'Misrepresentation',
        'Unauthorised Commitments',
        'Customer Safety',
        'Professional Conduct',
        'Regulatory Compliance'
      ],
      index: true
    },
    severity: {
      type: String,
      required: true,
      enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'],
      index: true
    },
    detectionMethod: {
      type: String,
      required: true,
      enum: ['DETERMINISTIC', 'AI_CONTEXTUAL', 'HYBRID'],
      default: 'HYBRID'
    },
    // Deterministic patterns (regex strings) evaluated by the invariant engine
    deterministicPatterns: [{ type: String }],
    // Human-readable rules for contextual AI evaluation
    rules: [{ type: String }],
    exampleViolating: { type: String, default: '' },
    exampleCompliant: { type: String, default: '' },
    isActive: { type: Boolean, default: true, index: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Policy', policySchema);
