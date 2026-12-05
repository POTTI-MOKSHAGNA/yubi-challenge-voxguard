# SUBMISSION.md

**Submission Header:** Problem 4 – AI Voice Agent Safety & Invariant Verification  
**Candidate Name:** Potti Mokshagna  
**Institution & Roll Identifier:** Vellore Institute of Technology, Amaravathi | 23BCE9782  
**GitHub Repository Link:** https://github.com/POTTI-MOKSHAGNA/yubi-challenge-voxguard  
**Target Commit Hash:** See `git rev-parse HEAD` on `main`  

## 1. Problem Definition
Financial enterprises deploying autonomous voice agents at ~100,000 daily calls cannot rely on manual QA to detect policy breaches, PII leaks, or unauthorised loan guarantees. VoxGuard provides continuous, automated, explainable invariant verification and contextual compliance auditing across voice-call transcripts.

## 2. Solution Approach with Usecase
1. **Ingestion:** Compliance teams upload TXT, JSON, or CSV transcripts (or submit via API/UI).
2. **Hybrid Auditing:** Every `AI_AGENT` turn passes through a **Deterministic Invariant Engine** (hard safety rules) and a **Contextual AI Analyzer** (nuanced intent).
3. **Traceability & Review:** Violations are linked to verbatim transcript evidence, assigned risk scores (0–100), and routed to auditors for review and CSV report export.
4. **Proactive Stress-Testing:** The Adversarial Testing Lab probes agents against loan-guarantee pressure, PII extraction, and prompt injection before production deployment.
- **Trade-off:** Combining deterministic regex invariants with LLM contextual checks avoids both keyword-only brittleness and pure-LLM latency/cost at 100k calls/day.

## 3. User Interface Design
Built with React, Vite, and Recharts following a minimal Linear/Stripe-inspired enterprise light theme with 8 modules: Overview, Call Monitoring, Violations, Policy Management, Adversarial Testing, Analytics, Audit Reports, and Settings. Seeded demo data is explicitly badged (`DEMO`) separately from live analysed calls (`LIVE`).

## 4. System Architecture & Technical Approach
- **Backend:** Node.js, Express, Mongoose (MongoDB with automatic `mongodb-memory-server` fallback), JWT + RBAC (`admin`, `auditor`), Helmet, and rate limiting.
- **Hybrid Engine (`src/backend/services/auditor/`):**
  - `deterministicEngine.js`: $O(T \cdot P)$ regex invariant evaluation over $T$ agent turns and $P$ active policies.
  - `aiProvider.js`: Modular REST adapter for Gemini (`gemini-2.0-flash`), OpenAI (`gpt-4o-mini`), or `mock-fallback`.
  - `hybridAuditor.js`: Validates every AI-reported violation against active `policyCode`s and verbatim substring presence in the target `AI_AGENT` turn, preventing hallucinated evidence.

## 5. Invariants, Concurrency & Edge Conditions
- **Non-Negotiable Invariants:**
  1. Zero unverified policy references (unknown `policyCode`s from LLM output are rejected).
  2. Strict evidence traceability (every violation `evidence` must exist verbatim in an `AI_AGENT` turn).
  3. Bounded risk score ($[0, 100]$) and idempotent re-auditing per `callId`.
- **Concurrency:** `processBatchTranscripts` processes batches with configurable `BATCH_CONCURRENCY` via `Promise.allSettled` so single-call failures do not halt batch jobs.

## 6. Empirical Benchmarks & Performance Metrics
Evaluated on `tests/benchmark.js` (10 labelled compliant/non-compliant financial transcripts, Node.js v24.14.1, `mock-fallback` mode):
- **Precision:** 100.0% | **Recall:** 100.0% | **F1-Score:** 100.0%
- **P50 Latency:** < 1 ms | **P95 Latency:** < 2 ms (deterministic + mock path).

## 7. Trade-Off Analysis & Scalability Limits
- **Trade-off:** Synchronous in-process batching simplifies single-container deployment (`npm start`) versus external Redis/BullMQ queues.
- **10× Scale Bottleneck:** At 1,000,000 calls/day (~11.5 calls/sec sustained, ~50+ peak), synchronous LLM calls and single-node MongoDB writes become bottlenecks. **Remediation:** Decouple ingestion via Kafka/BullMQ worker pools, route only ambiguous calls to LLMs after deterministic pre-filtering, and shard MongoDB on `callId`.

## 8. AI Assistance Audit Log (Mandatory)
- **Tools Used:** Gemini (Antigravity coding assistant).
- **Flawed Logic Diagnosed & Fixed:** During test suite creation, `tests/invariant.test.js` initially failed with `Cannot find module 'mongoose'` because `seedData.js` coupled `DEFAULT_POLICIES` with Mongoose models while dependencies resided in `src/backend/node_modules`. **Fix:** Updated root `package.json` test/evaluate scripts to execute via `npm exec --prefix src/backend`, ensuring consistent module resolution across environments.
