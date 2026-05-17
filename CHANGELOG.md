# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-05-17

### Added
- **Multi-Agent AI Pipeline**:
  - Agent 1: Extracts and normalizes User Flows from PRD/Requirements documents.
  - Agent 2: Generates comprehensive Test Scenarios (Happy, Negative, Edge, Validation) from User Flows.
  - Agent 3: Translates Test Scenarios into execution-ready AutoMobile YAML scripts.
- **Advanced Document Management**:
  - Project-based organization with hierarchical file tree (drag & drop, folders).
  - Multi-format support with in-app preview: PDF, DOCX, TXT, MD, JSON, YAML.
- **Stateful Human-in-the-Loop (HITL)**:
  - Review gates between Agents to validate AI output.
  - Feedback loops allowing users to adjust output dynamically.
  - Partial re-run with cascade invalidation across the pipeline.
- **Project Membership & Quota System**:
  - Role-based Access Control (Owner, Editor, Viewer).
  - Credit/Quota limiting for Agent executions.
  - Admin Dashboard for user management.
- **Enterprise UI/UX**:
  - SaaS-style Landing Page.
  - Fully responsive Dashboard with resizable panels.
  - Internationalization (i18n) supporting English (EN) and Vietnamese (VI).
  - Real-time output streaming (SSE) with interactive progress tracking.
- **DevOps & Architecture**:
  - Docker Compose setup with Multi-stage builds.
  - Host-machine LLM routing support (`host.docker.internal`).
  - Architecture Decision Records (ADRs) and comprehensive documentation.

### Fixed
- Fixed token truncation overflow by implementing Segmented Loop processing (ADR-3).
- Resolved `<Trans>` component rendering crashes in `react-i18next` for complex JSX structures.

### Security
- Migrated away from plain UI database modifications to strict SQL migrations (`001_initial.sql`).
- Enforced Row Level Security (RLS) via Supabase for all tenant data isolation.
