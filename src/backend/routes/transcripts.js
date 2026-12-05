const express = require('express');
const multer = require('multer');
const CallTranscript = require('../models/CallTranscript');
const AuditResult = require('../models/AuditResult');
const Violation = require('../models/Violation');
const { authenticate, authorize } = require('../middleware/auth');
const { parseTxtTranscript, parseJsonTranscript, parseCsvTranscript } = require('../services/transcriptParser');
const { processSingleTranscript, processBatchTranscripts } = require('../services/auditPipeline');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.get('/', authenticate, async (req, res) => {
  try {
    const { search, status, agentId, page = 1, limit = 25 } = req.query;
    const filter = {};
    if (status) filter.processingStatus = status;
    if (agentId) filter.agentId = agentId;
    if (search) {
      filter.$or = [
        { callId: { $regex: search, $options: 'i' } },
        { customerId: { $regex: search, $options: 'i' } },
        { agentId: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [transcripts, total] = await Promise.all([
      CallTranscript.find(filter).sort({ callTimestamp: -1 }).skip(skip).limit(Number(limit)).lean(),
      CallTranscript.countDocuments(filter)
    ]);

    const callIds = transcripts.map((t) => t.callId);
    const results = await AuditResult.find({ callId: { $in: callIds } }).lean();
    const resultMap = new Map(results.map((r) => [r.callId, r]));

    const enriched = transcripts.map((t) => ({
      ...t,
      auditResult: resultMap.get(t.callId) || null
    }));

    res.json({ transcripts: enriched, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:callId', authenticate, async (req, res) => {
  try {
    const transcript = await CallTranscript.findOne({ callId: req.params.callId }).lean();
    if (!transcript) return res.status(404).json({ error: 'Transcript not found.' });
    const [auditResult, violations] = await Promise.all([
      AuditResult.findOne({ callId: req.params.callId }).lean(),
      Violation.find({ callId: req.params.callId }).lean()
    ]);
    res.json({ transcript, auditResult, violations });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/manual', authenticate, async (req, res) => {
  try {
    const { callId, agentId, customerId, durationSec, rawTranscript, turns } = req.body;
    const parsedTurns = Array.isArray(turns) && turns.length > 0 ? turns : parseTxtTranscript(rawTranscript);
    if (parsedTurns.length === 0) {
      return res.status(400).json({ error: 'Transcript must contain at least one speaker turn.' });
    }

    const doc = await CallTranscript.create({
      callId: callId || `CALL-${Date.now()}`,
      agentId: agentId || 'AGT-LOAN-01',
      customerId: customerId || `CUST-ANON-${Math.floor(1000 + Math.random() * 9000)}`,
      durationSec: Number(durationSec) || parsedTurns.length * 10,
      turns: parsedTurns,
      rawTranscript: rawTranscript || '',
      sourceFormat: 'MANUAL',
      processingStatus: 'PENDING',
      isDemoData: false
    });

    const outcome = await processSingleTranscript(doc);
    res.status(201).json({ transcript: doc, ...outcome });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/upload', authenticate, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });
    const ext = req.file.originalname.split('.').pop().toLowerCase();
    const content = req.file.buffer.toString('utf-8');

    let items = [];
    if (ext === 'json') {
      items = parseJsonTranscript(content);
    } else if (ext === 'csv') {
      items = parseCsvTranscript(content);
    } else if (ext === 'txt') {
      items = [
        {
          callId: req.body.callId || `CALL-TXT-${Date.now()}`,
          agentId: req.body.agentId || 'AGT-LOAN-01',
          customerId: req.body.customerId || `CUST-ANON-${Math.floor(1000 + Math.random() * 9000)}`,
          durationSec: 120,
          turns: parseTxtTranscript(content)
        }
      ];
    } else {
      return res.status(400).json({ error: 'Unsupported file format. Upload .txt, .json, or .csv.' });
    }

    const docs = await CallTranscript.insertMany(
      items.map((item) => ({
        ...item,
        sourceFormat: ext.toUpperCase(),
        processingStatus: 'PENDING',
        isDemoData: false
      }))
    );

    await processBatchTranscripts(docs);
    res.status(201).json({ message: `Processed ${docs.length} transcript(s).`, count: docs.length, callIds: docs.map((d) => d.callId) });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:callId', authenticate, authorize('admin'), async (req, res) => {
  try {
    const deleted = await CallTranscript.findOneAndDelete({ callId: req.params.callId });
    if (!deleted) return res.status(404).json({ error: 'Transcript not found.' });
    await Promise.all([
      Violation.deleteMany({ callId: req.params.callId }),
      AuditResult.deleteMany({ callId: req.params.callId })
    ]);
    res.json({ message: 'Transcript and associated audit records deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
