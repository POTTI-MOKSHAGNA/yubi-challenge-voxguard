const express = require('express');
const Policy = require('../models/Policy');
const AuditLog = require('../models/AuditLog');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const policies = await Policy.find().sort({ policyCode: 1 }).lean();
    res.json({ policies });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const policy = await Policy.create(req.body);
    await AuditLog.create({
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'CREATE_POLICY',
      targetResource: policy.policyCode
    });
    res.status(201).json({ policy });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const policy = await Policy.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!policy) return res.status(404).json({ error: 'Policy not found.' });
    await AuditLog.create({
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'UPDATE_POLICY',
      targetResource: policy.policyCode
    });
    res.json({ policy });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const policy = await Policy.findByIdAndDelete(req.params.id);
    if (!policy) return res.status(404).json({ error: 'Policy not found.' });
    await AuditLog.create({
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'DELETE_POLICY',
      targetResource: policy.policyCode
    });
    res.json({ message: 'Policy deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
