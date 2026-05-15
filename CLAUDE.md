# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Mobile Test Generation System** — a multi-agent pipeline that converts product documents (PRD, User Flow, UI Description) into AutoMobile YAML test automation scripts. Three AI agents run sequentially: Agent 1 normalizes UX flows, Agent 2 designs test scenarios, Agent 3 generates YAML.

## Architecture

Three separate services, each with its own process and Dockerfile:

```
frontend/   React + TypeScript + Vite + Zustand + Tailwind v4  (port 5173)
backend/    Node.js + Express — API gateway + DB layer          (port 3000)
agents/     Python + FastAPI + LangGraph — AI agent runners     (port 8000)
```

**Data layer**: Supabase (PostgreSQL + Storage). All DB access goes through Supabase JS SDK in the backend; agents receive content via the backend, not Supabase directly.

**Request flow**: Frontend → Backend (`/api/v1/...`) → Backend calls Python agents (`/v1/agent/run`) → Python streams SSE back to Backend → Backend relays SSE to Frontend.

### Backend (`backend/src/`)

- `server.js` — Express entry point
- `config/environment.js` — all env vars in one place; `AGENTS_BASE_URL` points to Python service
- `models/` — Supabase query wrappers (Task, Document, Testcase, Project, etc.)
- `services/WorkflowService.js` — core pipeline logic: creates Tasks, fetches documents, calls AgentService, saves results
- `services/AgentService.js` — streams SSE from Python agents via `axios`
- `routes/workflows.js` — workflow trigger endpoints + SSE relay endpoint
- `migrations/` — numbered SQL migration files (apply manually to Supabase)

### Python Agents (`agents/`)

- `main.py` — FastAPI app; single endpoint `POST /v1/agent/run` dispatches to the right agent by `node_target` field
- `src/agents/agent_1.py`, `agent_2.py`, `agent_3.py` — LangGraph-based agents; each exports `run_agent_*` and `stream_agent_*`
- `src/schemas.py` — Pydantic input/output schemas shared across agents
- `src/workflows/main_pipeline.py` — LangGraph graph definition

### Frontend (`frontend/src/`)

- `store/useAppStore.ts` — primary Zustand store; holds pipeline state (`currentTaskId`, `activeAgentType`, `taskStatus`, `taskResult`, SSE logs, agent-specific task IDs)
- `store/useAuthStore.ts` — Supabase auth session
- `store/usePipelineStore.ts`, `useQuotaStore.ts` — pipeline versioning and quota state
- `services/api.ts` — all API calls; uses `axios` with base URL `/api/v1` (proxied by Vite in dev)
- `pages/FlowAnalysis/` — Agent 1 trigger + result display
- `pages/TestScenarios/` — Agent 2 trigger + result display
- `pages/YamlExport/` — Agent 3 trigger + YAML download
- `pages/DocumentManagement/` — file upload and project/folder tree

**Key pattern**: `useAppStore` has `restoreAgent1/2/3Session()` that re-hydrates pipeline state from `session_states` DB table on page load, so users can resume across browser sessions.

## Development Commands

### Docker (recommended — runs all three services)

```bash
docker-compose up --build
```

### Individual services

**Backend**

```bash
cd backend
npm install
npm run dev        # nodemon, port 3000
npm test           # jest --runInBand
```

**Frontend**

```bash
cd frontend
npm install
npm run dev        # vite, port 5173
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
npm test           # vitest run
```

**Agents**

```bash
cd agents
pip install -r requirements.txt
python main.py     # uvicorn on port 8000
```

### Running tests

Python tests (unit + regression):

```bash
pytest                          # all tests
pytest -m unit                  # fast unit tests only
pytest -m regression            # agent regression tests
pytest tests/test_agent_1_parsing.py   # single file
```

Backend tests:

```bash
cd backend && npm test
```

Frontend tests:

```bash
cd frontend && npm test
```

E2E tests (requires all services running):

```bash
pytest test_e2e.py
```

## Environment Variables

Each service has its own `.env`. See `.env.example` files for required keys.

**Backend** (`.env` required keys):

- `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`
- `SUPABASE_STORAGE_BUCKET` (default: `documents`)
- `AGENTS_BASE_URL` (default: `http://localhost:8000`)
- `FRONTEND_URL` (for CORS, default: `http://localhost:5173`)

**Agents** (`.env` required keys):

- `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` (whichever model the agents use)

**Frontend** (Vite env):

- `VITE_API_URL` — omit in dev (Vite proxies `/api/v1` to backend)

## Key Conventions

- **Task lifecycle**: Backend creates a `Task` record (`status=pending`), streams SSE from Python agents, updates `status=completed` and saves result JSON on completion.
- **SSE events**: three types — `progress` (log line), `completed` (result JSON), `error`.
- **Agent chaining**: Agent 2 takes Agent 1's `task_id` as input; Agent 3 takes Agent 2's `task_id`. The backend fetches the source task's result from DB and passes it to the Python agent.
- **Testcase rows**: Agent 2 creates one `testcases` row per scenario (`scenario_data` field); Agent 3 updates those rows with `automation_yaml`.
- **DB migrations**: files in `backend/migrations/` are numbered SQL files applied manually to Supabase. No migration runner — apply in order.
- **Project membership roles**: `owner | admin | editor | viewer`. Workflow triggers require `editor` or above (`MembershipService.requireProjectRole`).

## PR Requirements

Before creating a PR (from AGENTS.md):

1. Run `bash scripts/setup_hooks.sh` if not already done (installs git pre-push hook for AI logging)
2. PR description must include `## Summary` and `## Changes` sections listing changed files
3. Never commit `.ai-log/*.jsonl` files

## Coding Guidelines

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

### 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:

- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

### 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

### 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:

- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:

- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

### 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:

- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:

```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.
