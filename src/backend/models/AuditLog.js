const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    actorEmail: { type: String, required: true },
    actorRole: { type: String, required: true },
    action: { type: String, required: true },
    targetResource: { type: String, default: '' },
    details: { type: Object, default: {} }
  },
  { timestamps: true }
);

module.exports = mongoose.model('AuditLog', auditLogSchema);
