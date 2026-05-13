# Worklog — Mobile Auto Testcase Generator

Ghi lại phân công công việc, quyết định kỹ thuật, và brainstorming của nhóm.

---

## 📋 Bảng Phân Công Tổng Thể

| Hạng mục                           | Người phụ trách              | Thời gian | Trạng thái    |
| ---------------------------------- | ---------------------------- | --------- | ------------- |
| **Agent 1 — Flow Normalization**   | Nguyễn Việt Trung            | Tuần 1–3  | ✅ Hoàn thành |
| **Agent 2 — Test Scenario Design** | Đỗ Trọng Minh                | Tuần 2–3  | ✅ Hoàn thành |
| **Agent 3 — YAML Generation**      | Chu Bá Tuấn Anh              | Tuần 3–4  | ✅ Hoàn thành |
| **Backend API (Node.js/Express)**  | Nguyễn Việt Trung            | Tuần 1–5  | ✅ Hoàn thành |
| **Frontend (React + TypeScript)**  | Đỗ Trọng Minh                | Tuần 1–6  | ✅ Hoàn thành |
| **Database Schema (Supabase)**     | Nguyễn Việt Trung            | Tuần 1–2  | ✅ Hoàn thành |
| **File Upload & Tree UI**          | Chu Bá Tuấn Anh              | Tuần 1–2  | ✅ Hoàn thành |
| **SSE Streaming**                  | Nguyễn Việt Trung            | Tuần 2    | ✅ Hoàn thành |
| **HITL (Human-in-the-loop)**       | Nguyễn Việt Trung            | Tuần 3–4  | ✅ Hoàn thành |
| **Pipeline Versioning**            | Nguyễn Việt Trung            | Tuần 5    | ✅ Hoàn thành |
| **Project Membership / Roles**     | Chu Bá Tuấn Anh              | Tuần 4    | ✅ Hoàn thành |
| **Credits / Quota System**         | Nguyễn Việt Trung            | Tuần 5    | ✅ Hoàn thành |
| **Admin Panel**                    | Nguyễn Việt Trung            | Tuần 5    | ✅ Hoàn thành |
| **Profile Page + Avatar**          | Chu Bá Tuấn Anh              | Tuần 4    | ✅ Hoàn thành |
| **Unit Tests (FE + BE + Agents)**  | Chu Bá Tuấn Anh              | Tuần 4    | ✅ Hoàn thành |
| **Docker Compose Setup & Tối Ưu**  | Chu Bá Tuấn Anh / Việt Trung | Tuần 4    | ✅ Hoàn thành |
| **SQL Migration Script**           | Chu Bá Tuấn Anh              | Tuần 5    | ✅ Hoàn thành |
| **Admin Dashboard**                | Chu Bá Tuấn Anh / Việt Trung | Tuần 6    | ✅ Hoàn thành |
| **Landing Page v2**                | Đỗ Trọng Minh                | Tuần 6    | ✅ Hoàn thành |
| **i18n (EN/VI)**                   | Đỗ Trọng Minh                | Tuần 6    | ✅ Hoàn thành |
| **JOURNAL.md & WORKLOG.md**        | Đỗ Trọng Minh                | Tuần 6    | ✅ Hoàn thành |
| **Pitch Deck**                     | Cả nhóm                      | Tuần 6    | 🔄 Đang làm   |
| **Deploy Production**              | Nguyễn Việt Trung            | Tuần 6    | ✅ Hoàn thành |

---

## 🏃 Sprint Log

### Sprint 1 — 31/03 → 06/04/2026

| Task                                        | Người làm  | Deadline | Trạng thái |
| ------------------------------------------- | ---------- | -------- | ---------- |
| Thiết kế kiến trúc 3-Agent Pipeline         | Cả nhóm    | 01/04    | ✅ Xong    |
| Setup project (React, Node, Python, Docker) | Việt Trung | 02/04    | ✅ Xong    |
| Database schema (Supabase)                  | Việt Trung | 03/04    | ✅ Xong    |
| File Upload + Document Tree UI              | Trọng Minh | 05/04    | ✅ Xong    |
| Supabase Auth integration                   | Trọng Minh | 04/04    | ✅ Xong    |
| Agent 1 prototype (cơ bản)                  | Việt Trung | 06/04    | ✅ Xong    |
| README + docs cơ bản                        | Tuấn Anh   | 06/04    | ✅ Xong    |

---

### Sprint 2 — 07/04 → 13/04/2026

| Task                                        | Người làm  | Deadline | Trạng thái |
| ------------------------------------------- | ---------- | -------- | ---------- |
| Agent 1 hoàn thiện (JSON output)            | Việt Trung | 09/04    | ✅ Xong    |
| SSE streaming cho Agent output              | Việt Trung | 10/04    | ✅ Xong    |
| Agent 2 prototype + JSON-Batch optimization | Trọng Minh | 11/04    | ✅ Xong    |
| Session state (restore khi reload)          | Trọng Minh | 12/04    | ✅ Xong    |
| Database refactor (tách bảng riêng)         | Việt Trung | 10/04    | ✅ Xong    |
| Agent 3 prototype                           | Tuấn Anh   | 13/04    | ✅ Xong    |

---

### Sprint 3 — 14/04 → 20/04/2026

| Task                                 | Người làm  | Deadline | Trạng thái |
| ------------------------------------ | ---------- | -------- | ---------- |
| Agent 3 hoàn thiện (YAML output)     | Tuấn Anh   | 16/04    | ✅ Xong    |
| HITL Agent 2 & 3                     | Việt Trung | 17/04    | ✅ Xong    |
| Partial Rerun (cascade invalidation) | Việt Trung | 18/04    | ✅ Xong    |
| Session state & History UI refactor  | Việt Trung | 19/04    | ✅ Xong    |
| Cải thiện Agent 3 prompt             | Tuấn Anh   | 20/04    | ✅ Xong    |

---

### Sprint 4 — 21/04 → 27/04/2026

| Task                                | Người làm  | Deadline | Trạng thái |
| ----------------------------------- | ---------- | -------- | ---------- |
| Viết toàn bộ Tests (FE, BE, Agents) | Tuấn Anh   | 24/04    | ✅ Xong    |
| Cấu hình Docker Host-machine LLM    | Tuấn Anh   | 24/04    | ✅ Xong    |
| Project Membership (invite, roles)  | Tuấn Anh   | 25/04    | ✅ Xong    |
| Profile Page + Avatar upload        | Tuấn Anh   | 26/04    | ✅ Xong    |
| Tối ưu Dockerfile đa tầng (speed)   | Trọng Minh | 27/04    | ✅ Xong    |

---

### Sprint 5 — 28/04 → 04/05/2026

| Task                                  | Người làm  | Deadline | Trạng thái |
| ------------------------------------- | ---------- | -------- | ---------- |
| Credits/Quota system                  | Việt Trung | 30/04    | ✅ Xong    |
| Admin panel (user management)         | Việt Trung | 01/05    | ✅ Xong    |
| Pipeline Versioning (draft/committed) | Việt Trung | 30/04    | ✅ Xong    |
| Resizable panels UI                   | Việt Trung | 29/04    | ✅ Xong    |
| Cải thiện SQL migration script (001)  | Tuấn Anh   | 02/05    | ✅ Xong    |
| Fix Agent 3 system prompt             | Tuấn Anh   | 29/04    | ✅ Xong    |
| CLAUDE.md + AGENTS.md documentation   | Tuấn Anh   | 03/05    | ✅ Xong    |

---

### Sprint 6 — 05/05 → 12/05/2026

| Task                                | Người làm  | Deadline | Trạng thái  |
| ----------------------------------- | ---------- | -------- | ----------- |
| Landing Page v2 (SaaS redesign)     | Trọng Minh | 08/05    | ✅ Xong     |
| Routing refactor (public/protected) | Trọng Minh | 08/05    | ✅ Xong     |
| Unit tests Landing Page             | Trọng Minh | 08/05    | ✅ Xong     |
| Markdown preview improvements       | Việt Trung | 09/05    | ✅ Xong     |
| i18n EN/VI (i18next)                | Trọng Minh | 12/05    | ✅ Xong     |
| JOURNAL.md + WORKLOG.md cập nhật    | Trọng Minh | 12/05    | ✅ Xong     |
| Pitch Deck slides                   | Cả nhóm    | 13/05    | 🔄 Đang làm |

---

## 🏛️ Quyết Định Kỹ Thuật (ADR)

### [ADR-1] Kiến trúc 3-Agent tuần tự — 31/03/2026

**Bối cảnh:** Bài toán tự động sinh test case từ tài liệu rất phức tạp. Cần chia nhỏ thành các bước độc lập.

**Các lựa chọn đã xem xét:**

- **Single Agent:** 1 LLM xử lý toàn bộ từ PRD → YAML. Đơn giản nhưng hallucination cao, khó debug.
- **2 Agents:** Flow Normalize + YAML Gen. Bỏ qua bước "thinking" QA logic.
- **3 Agents (tuần tự):** Mỗi agent có nhiệm vụ rõ ràng — normalize → design → translate.

**Quyết định:** 3 Agents. Mỗi Agent có input/output contract rõ ràng, dễ test độc lập, và dễ cải thiện từng phần.

**Hệ quả:** Phức tạp hơn để implement (pipeline state management), nhưng chất lượng output cao hơn đáng kể và dễ debug khi lỗi.

---

### [ADR-2] JSON-First Output cho tất cả Agents — 11/04/2026

**Bối cảnh:** Agent ban đầu output Markdown — parser không ổn định và bị lỗi cắt đuôi (truncation) với tài liệu lớn.

**Các lựa chọn đã xem xét:**

- **Markdown:** Dễ đọc với human, nhưng parsing bằng máy không ổn định.
- **JSON structured:** Machine-readable, strict schema, dễ validate.
- **YAML:** Phù hợp output cuối (Agent 3), nhưng không phù hợp làm contract trung gian.

**Quyết định:** JSON-First cho tất cả intermediate outputs. Agent 3 output YAML (vì đó là yêu cầu của AutoMobile tool).

**Hệ quả:** Cần thiết kế JSON schema cho mỗi Agent output. Trade-off: ít human-readable hơn trong debug, nhưng 100% ổn định.

---

### [ADR-3] Segmented Loop — Một LLM Call per Unit — 11/04/2026

**Bối cảnh:** Token overflow khi gửi toàn bộ 20+ flows vào 1 LLM call. Output bị cắt đuôi, format sai.

**Quyết định:** Tách ra: mỗi LLM call xử lý đúng 1 flow (Agent 2) hoặc 1 test scenario (Agent 3). Merge kết quả sau.

**Hệ quả:** Giải quyết 100% lỗi truncation. Tốc độ chậm hơn tuyến tính (N calls thay vì 1 call), nhưng độ tin cậy đạt 100%.

---

### [ADR-4] Supabase làm Auth + Storage — 31/03/2026

**Bối cảnh:** Cần Auth system và file storage nhanh chóng mà không build từ đầu.

**Các lựa chọn đã xem xét:**

- **Firebase:** Ecosystem tốt nhưng vendor lock-in cao.
- **Supabase:** PostgreSQL-based, open-source, Row Level Security mạnh.
- **Custom Auth (JWT):** Tự làm, kiểm soát hoàn toàn nhưng tốn thời gian.

**Quyết định:** Supabase — setup nhanh, RLS policy phù hợp cho multi-tenant app, PostgreSQL quen thuộc hơn Firestore.

**Hệ quả:** Bị ràng buộc với Supabase PostgreSQL schema. Migration sang DB khác sẽ tốn công.

---

### [ADR-5] SSE (Server-Sent Events) cho Streaming Output — 09/04/2026

**Bối cảnh:** Agent có thể chạy 30s–2 phút. Cần hiển thị output real-time thay vì chờ loading spinner.

**Các lựa chọn đã xem xét:**

- **Polling:** Client hỏi server mỗi 1s. Đơn giản nhưng inefficient.
- **WebSocket:** Bidirectional, overhead setup cao hơn.
- **SSE (Server-Sent Events):** One-way stream từ server → client. Đơn giản, native browser support.

**Quyết định:** SSE — phù hợp với use case one-directional streaming của AI output.

**Hệ quả:** Client không thể push data ngược lại qua SSE. Dùng HTTP endpoint riêng cho feedback/control.

---

### [ADR-6] Tối ưu Docker & Chạy Host-Machine LLM — 25/04/2026

**Bối cảnh:** Build image quá lâu làm giảm tốc độ phát triển. Đồng thời, cần chạy các LLM nội bộ (Ollama/LMStudio) từ máy host thay vì gọi API ngoài để tiết kiệm chi phí lúc dev.

**Các lựa chọn đã xem xét:**

- **Build bình thường + API ngoài:** Chậm và tốn tiền API.
- **Multi-stage build + Host network:** Dùng Docker multi-stage để cache `node_modules` và cấu hình host-gateway để container gọi được LLM dưới máy local.

**Quyết định:** Viết lại `Dockerfile` (tách layer npm install) và cấu hình `docker-compose.yml` thêm host-machine routing.

**Hệ quả:** Thời gian build giảm từ 5 phút xuống còn < 1 phút. Dev có thể test Agents không tốn phí bằng mô hình local.

---

## 🐛 Bug Quan Trọng

### Bug: `<Trans>` component gây blank page — 12/05/2026

**Triệu chứng:** Trang Landing Page hiển thị blank hoàn toàn sau khi thêm i18n.

**Root cause:** `<Trans i18nKey>` dùng template `<1>...</1>` cho inline components, nhưng khi component là `<br/>` (self-closing) thì React không render được đúng. Crash không có error message rõ ràng trên console production build.

**Fix:** Tách translation key thành `titleMain` + `titleHighlight` + `subtitleEnd`. Dùng `t()` thuần kết hợp JSX trực tiếp thay vì `<Trans>`.

**Học được:** `<Trans>` phù hợp cho rich text đơn giản (link, bold). Với JSX phức tạp hơn (br + span + gradient), tách key đơn giản hơn và ít bug hơn.

---

### Bug: Token Overflow Agent 2 — 11/04/2026

**Triệu chứng:** Agent 2 output bị cắt đuôi khi tài liệu > 20 flows. JSON không valid, FE parse lỗi.

**Root cause:** Gửi toàn bộ 20+ flows vào 1 LLM call → vượt context window → model cắt output.

**Fix:** Implement Segmented Loop — gọi LLM lần lượt cho từng flow, merge JSON array sau.

**Code thay đổi:** `agents/src/agent2.py` — thêm `for flow in flows: result = call_llm(flow)`

---

### Bug: Merge conflict mất files quota/pipeline API — 08/05/2026

**Triệu chứng:** Sau khi merge `feat-observation` vào `main`, các file `quotaApi.ts` và `pipelineApi.ts` bị mất.

**Root cause:** Khi resolve conflict thủ công, 2 file trên bị chọn "incoming" rỗng thay vì "current".

**Fix:** Restore từ branch `feat-observation`, cherry-pick commit cụ thể.

**Học được:** Merge branches lớn cần review từng file một. Dùng `git diff HEAD~1` để verify sau khi merge.
