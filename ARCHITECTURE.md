# Kiến trúc hệ thống — Current State & Future State

---

## CURRENT STATE

### Tổng quan pipeline

```
Tài liệu (PDF/DOCX)
    ↓
[Agent 1] Extract & Normalize UX Flows
    ↓  (human review — UI gate, không có backend enforcement)
[Agent 2] Generate Test Scenarios (Happy / Negative / Edge)
    ↓  (human review — UI gate, không có backend enforcement)
[Agent 3] Generate Automation YAML (Appium/AutoMobile format)
    ↓
Export / Download
```

---

### Stack

| Layer | Tech |
|---|---|
| Frontend | React + TypeScript + Zustand + Tailwind v4 |
| Backend API | Node.js + Express |
| Agents | Python + FastAPI + LangGraph (Agent 1, 2, 3 riêng biệt) |
| Database | Supabase (PostgreSQL) |
| Streaming | SSE (Server-Sent Events) — Node.js relay giữa FE và Python agents |

---

### Database Schema hiện tại

```
projects
├── project_id (PK)
├── name
└── ...

folders
├── folder_id (PK)
├── project_id → projects
├── parent_id → folders (self-ref)
└── ...

documents
├── document_id (PK)
├── project_id → projects
├── folder_id → folders (nullable)
├── file_name, file_type, file_url
└── ...

tasks
├── id (PK)
├── document_id → documents       ← chỉ link 1 doc (Agent 1 có thể dùng nhiều)
├── document_ids (JSON array)     ← workaround để lưu nhiều doc
├── type: extract-flows | generate-testcases | generate-automation
├── status: pending | processing | completed | failed
├── result (JSON blob)            ← Agent 1 output lưu ở đây
└── error

testcases
├── id (PK)
├── task_id → tasks
├── feature_name
├── flow_name
├── scenario_data (JSON)          ← Agent 2 output
├── automation_yaml (text)        ← Agent 3 output
└── yaml_filename                 ← Agent 3 output

session_states
├── id (PK)
├── page: 'flow_analysis' | 'test_scenarios' | 'yaml_export'
├── selected_doc_ids (JSON array)
├── task_id                       ← bookmark taskId gần nhất
└── metadata (JSON)               ← sourceTaskId, inputSignature, lastRunAt...
```

**Vấn đề của schema hiện tại:**
- `tasks` không có `project_id` trực tiếp — phải trace qua document → project (sai về mặt nghiệp vụ: task thuộc project, không thuộc document)
- `tasks` có cả `document_id` (FK, 1 doc) lẫn `document_ids` (JSON array) song song — workaround, không nhất quán
- Bảng `testcases` làm 2 việc khác nhau: lưu Agent 2 output (`scenario_data`) và Agent 3 output (`automation_yaml`) — phân biệt nhau bằng NULL columns
- `testcases` không có `project_id` trực tiếp
- Không có FK traceability: YAML nào của Agent 3 đến từ scenario nào của Agent 2, từ flow nào của Agent 1
- `session_states` là UI bookmark lưu vào DB — không phải domain data

---

### API Endpoints

```
POST /api/v1/workflows/extract-flows          → trigger Agent 1
POST /api/v1/workflows/generate-testcases     → trigger Agent 2
POST /api/v1/workflows/generate-automation    → trigger Agent 3
POST /api/v1/workflows/resolve-unknowns       → inject human resolution vào task đang chạy

GET  /api/v1/workflows/status/:task_id        → SSE stream (progress / completed / error)
GET  /api/v1/workflows/tasks                  → list tasks
GET  /api/v1/workflows/tasks/:task_id         → get task + testcases
GET  /api/v1/workflows/latest/:documentId     → latest task của 1 document

GET/POST /api/v1/sessions/:page               → đọc/ghi session_state
```

---

### Workflow xử lý (chi tiết)

```
FE trigger Agent 1
  → POST /extract-flows { document_ids }
  → Node.js tạo Task record (status=pending)
  → Node.js gọi Python agents qua HTTP (streaming)
  → Python agent xử lý → trả SSE events:
      event: progress  (log messages)
      event: completed (result JSON)
      event: error
  → Node.js relay SSE về FE
  → Khi completed: Node.js lưu result vào tasks.result, status=completed
  → FE đọc result từ store (Zustand)
```

```
FE trigger Agent 2
  → POST /generate-testcases { task_id: <agent1_task_id> }
  → Node.js fetch Agent 1 result từ DB
  → Gọi Python agent với flows data
  → Khi completed: Node.js bulkCreate testcases rows (1 row/scenario)
  → FE load testcases qua GET /tasks/:task_id
```

```
FE trigger Agent 3
  → POST /generate-automation { task_id: <agent2_task_id>, framework }
  → Node.js fetch testcases của Agent 2 task
  → Gọi Python agent với scenarios data
  → Trong khi stream: partial save YAML ngay khi nhận event progress { new_files }
  → Khi completed: dedup và bulk save remaining YAMLs vào testcases table
```

---

### State management FE (Zustand store)

Store là **in-memory**. Các field liên quan đến pipeline:

```typescript
currentTaskId: string | null
taskStatus: 'pending' | 'processing' | 'completed' | 'failed' | null
activeAgentType: 'agent1' | 'agent2' | 'agent3' | null
taskProjectId: string | null      // project context khi task chạy
taskResult: Record<string, unknown> | null
```

`useWorkflowState` hook derive step statuses từ store:
- Step 4 (Xuất YAML) chỉ unlock khi `activeAgentType === 'agent2' && taskStatus === 'completed' && taskProjectId === currentProjectId`

**Vấn đề hiện tại (đã fix):**
- Khi switch project rồi quay lại, store reset về null
- `FlowAnalysis` có restore Agent 1 session từ DB
- `TestScenarios` và `YamlExport` đã được thêm restore logic (restoreAgent2Session, restoreAgent3Session)

---

### Quan hệ đúng giữa các model (đã xác định)

```
Project (1)
  ├── Folder (N, self-ref)
  ├── Document (N) ← user chọn subset để chạy Agent 1
  └── Task (N)     ← task.project_id (không FK qua document)
        └── Testcase (N) ← testcase.project_id + testcase.task_id
```

- **Task ↔ Document**: không có quan hệ trực tiếp — cùng thuộc 1 project, Agent 1 nhận `document_ids` chỉ để biết cần đọc file nào, không lưu lại trên task
- **Agent 1**: user chọn các docs trong project → task được tạo với `project_id`
- **Agent 2**: nhận task của Agent 1 làm input → tạo task mới + testcases, đều có `project_id`
- **Agent 3**: nhận task của Agent 2 làm input → tạo task mới + automation YAMLs, đều có `project_id`
- **session_states**: vẫn giữ `selected_doc_ids` (UI convenience — nhớ docs user đã chọn) và `inputSignature` (stale detection cho đến khi Phase 2 thay thế)

### Giới hạn hiện tại

1. **Không có lineage** — không biết Agent 2 chạy dựa trên Agent 1 nào ở tầng backend
2. **Không có cascade invalidation** — re-run Agent 1 không tự invalidate Agent 2, Agent 3
3. **Human review là UI gate giả** — user bấm nút "Chạy tiếp", không có cơ chế inject feedback
4. **Không có retry/checkpoint** — agent fail giữa chừng phải chạy lại từ đầu
5. **Agent 1 chưa xử lý tốt tài liệu không có `## BIG FEATURE` header**
6. **Không có export** (CSV, Excel, JSON, ZIP YAML)

---

---

## FUTURE STATE

### Phase 2 — Pipeline Run Model

**Mục tiêu:** Backend enforce lineage, cascade invalidation, audit trail. Không còn phụ thuộc vào UI session để biết "Agent 2 dùng Agent 1 nào".

#### 2 bảng mới cần thêm

```
pipeline_runs
├── id (PK)
├── project_id → projects
├── status: pending | running | completed | failed | partially_failed
├── created_by
└── created_at

pipeline_steps
├── id (PK)
├── run_id → pipeline_runs
├── parent_step_id → pipeline_steps   ← LINEAGE (Agent 2 → Agent 1 step nào)
├── agent_type: agent_1 | agent_2 | agent_3
├── task_id → tasks                   ← link vào execution record
├── input_snapshot (JSON)             ← input tại thời điểm chạy
├── output_snapshot (JSON)            ← output summary
├── status: pending | running | completed | failed | invalidated
└── invalidated_at                    ← null nếu còn valid
```

#### Thay đổi bảng hiện tại

```
tasks      → thêm pipeline_step_id (nullable, backwards compatible)
testcases  → thêm pipeline_step_id (nullable)
```

#### Behaviour mới

- Mỗi lần "Chạy Agent 1" → tạo `pipeline_run` + `pipeline_step` (agent_1)
- Mỗi lần "Chạy Agent 2" → tạo `pipeline_step` (agent_2) với `parent_step_id` = step Agent 1 đã dùng
- Re-run Agent 1 → tự động mark tất cả downstream steps là `status=invalidated`
- FE đọc `invalidated_at` để hiển thị warning chính xác (thay vì check session bookmark như hiện tại)
- Trace đầy đủ: YAML → scenario → flow → document

#### Traceability sau Phase 2

```
pipeline_run (1 lần chạy full pipeline)
  └── step: agent_1 (task_id=T1)
        └── step: agent_2 (task_id=T2, parent=agent_1_step)
              └── step: agent_3 (task_id=T3, parent=agent_2_step)

testcases (row level)
  ├── scenario_row (task_id=T2, pipeline_step_id=agent_2_step)
  └── yaml_row     (task_id=T3, pipeline_step_id=agent_3_step)
```

---

### Phase 3 — Human-in-the-Loop

#### Câu hỏi kiến trúc cần quyết định trước khi implement

**Human feedback có thay đổi nội dung prompt của agent tiếp theo không?**

**Option A — Approve/Reject only (không inject feedback)**

Human chỉ approve hoặc reject output của từng agent trước khi pipeline tiếp tục.

```
pipeline_steps thêm:
├── review_status: pending_review | approved | rejected
├── reviewed_by
├── reviewed_at
└── review_note (text, optional)
```

Flow:
```
Agent 1 complete
  → pipeline_step.status = 'completed', review_status = 'pending_review'
  → FE hiển thị "Chờ review"
  → Human approve → review_status = 'approved'
  → Backend trigger Agent 2 tự động
```

Không cần LangGraph. Phase 2 model đủ, thêm review fields.

---

**Option B — Feedback inject vào prompt (human thêm context, chỉnh sửa flows)**

Human có thể comment, chỉnh sửa output của Agent 1 trước khi Agent 2 chạy. Feedback được inject vào system prompt của Agent 2.

```
pipeline_steps thêm:
├── human_feedback (JSON)    ← structured edits hoặc free-text comment
└── feedback_injected_at
```

Yêu cầu thêm ở Python agents:
- Agent 2 nhận `human_feedback` trong request body
- Inject feedback vào context/system prompt trước khi LLM call

Có thể dùng LangGraph **interrupt node**:
```
[Agent 1 node] → [Human Review node — INTERRUPT] → resume → [Agent 2 node]
```

LangGraph phù hợp khi cần: interrupt thật sự, state persistence giữa sessions, replay từ bất kỳ node nào.

| Tính năng | Option A | Option B (LangGraph) |
|---|---|---|
| Approve/reject | ✅ | ✅ |
| Feedback inject vào prompt | ❌ | ✅ |
| Resume sau khi human approve | ✅ (đơn giản) | ✅ (native) |
| Re-run từ bất kỳ bước nào | Cần tự build | ✅ (replay node) |
| Complexity | Thấp | Cao |
| Thay đổi Python agents | Tối thiểu | Refactor lớn |

---

### Tóm tắt delta so với Current State

| | Phase 2 | Phase 3A | Phase 3B |
|---|---|---|---|
| Bảng DB mới | `pipeline_runs`, `pipeline_steps` | + review fields vào `pipeline_steps` | + `human_feedback` field |
| Bảng DB sửa | `tasks`, `testcases` thêm FK | Không đổi | Không đổi |
| Backend Node.js | CRUD pipeline, cascade invalidation | Review endpoint, auto-trigger | + Resume endpoint |
| Python Agents | Không đổi | Không đổi | Refactor sang LangGraph |
| Frontend | Lineage UI, invalidation warning | Review gate UI | + Feedback form |
| `session_states` | Có thể deprecated | Deprecated | Deprecated |
