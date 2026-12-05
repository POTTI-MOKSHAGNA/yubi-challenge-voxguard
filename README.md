# VoxGuard — AI Voice Agent Safety & Invariant Verification Platform

> **Yubi Engineering Campus Challenge — Problem Statement 4**
> *"Making AI Conversations Safe, Compliant and Accountable."*

## Architecture & Repository Layout

```text
yubi-challenge-voxguard/
├── README.md          # Architectural execution flow & one-command run instructions
├── SUBMISSION.md      # Technical engineering write-up (<= 800 words)
├── Dockerfile         # Production container with pinned dependencies
├── package.json       # Root orchestrator
├── .env.example       # Environment variable template
├── src/
│   ├── backend/       # Node.js + Express + Mongoose + Hybrid Auditing Engine
│   └── frontend/      # React + Vite + Recharts Enterprise Dashboard
└── tests/             # Invariant verification suite & precision/recall/latency benchmark
```

## One-Command Execution Routine

```bash
npm run setup && npm run build && npm start
```

Or via Docker:
```bash
docker build -t voxguard . && docker run -p 5000:5000 voxguard
```

- **App URL:** `http://localhost:5000`
- **Demo Admin:** `admin@voxguard.ai` / `Admin@123`
- **Demo Auditor:** `auditor@voxguard.ai` / `Auditor@123`
- **Database:** Automatically uses local MongoDB (`MONGODB_URI`) or falls back to `mongodb-memory-server` (`USE_IN_MEMORY_DB=auto`).
- **AI Provider:** Supports `gemini`, `openai`, or `mock` (clearly labelled fallback when no API key is set).

## Testing & Benchmarking

```bash
npm test       # Run automated invariant verification suite
npm run evaluate  # Run precision, recall, F1, and latency benchmark
```
