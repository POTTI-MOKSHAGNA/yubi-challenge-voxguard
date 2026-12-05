require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { connectDB } = require('./config/db');
const { seedDatabase } = require('./utils/seedData');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(
  rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: Number(process.env.RATE_LIMIT_MAX) || 500
  })
);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'VoxGuard API',
    aiProvider: process.env.AI_PROVIDER || 'mock',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/transcripts', require('./routes/transcripts'));
app.use('/api/policies', require('./routes/policies'));
app.use('/api/violations', require('./routes/violations'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/adversarial', require('./routes/adversarial'));
app.use('/api/analytics', require('./routes/analytics'));

// Serve built frontend in production or when dist exists
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(frontendDist, 'index.html'));
    }
  });
}

async function startServer() {
  await connectDB();
  await seedDatabase();
  app.listen(PORT, () => {
    console.log(`[VoxGuard] Server running on http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('[VoxGuard] Fatal startup error:', err);
    process.exit(1);
  });
}

module.exports = { app, startServer };
