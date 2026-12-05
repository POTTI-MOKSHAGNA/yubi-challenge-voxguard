const express = require('express');
const Violation = require('../models/Violation');
const AuditLog = require('../models/AuditLog');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const { severity, category, status, agentId, search, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (severity) filter.severity = severity;
    if (category) filter.category = category;
    if (status) filter.reviewStatus = status;
    if (agentId) filter.agentId = agentId;
    if (search) {
      filter.$or = [
        { callId: { $regex: search, $options: 'i' } },
        { policyName: { $regex: search, $options: 'i' } },
        { evidence: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [violations, total] = await Promise.all([
      Violation.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)).lean(),
      Violation.countDocuments(filter)
    ]);

    res.json({ violations, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/review', authenticate, async (req, res) => {
  try {
    const { reviewStatus, reviewNotes } = req.body;
    const violation = await Violation.findByIdAndUpdate(
      req.params.id,
      { reviewStatus, reviewNotes: reviewNotes || '', reviewedBy: req.user.email },
      { new: true, runValidators: true }
    );
    if (!violation) return res.status(404).json({ error: 'Violation not found.' });

    await AuditLog.create({
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'REVIEW_VIOLATION',
      targetResource: violation.violationId,
      details: { reviewStatus }
    });

    res.json({ violation });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
