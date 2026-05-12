# Mobile Auto Testcase Generator

Hệ thống multi-agent hỗ trợ chuyển đổi tài liệu sản phẩm thành test scenario và automation YAML cho mobile testing.

Pipeline hiện tại gồm 3 stage:

```mermaid
flowchart LR
  D["PRD / User Flow documents"] --> A1["Agent 1: Flow Extraction"]
  A1 --> A2["Agent 2: Test Scenario Generation"]
  A2 --> A3["Agent 3: Mobile Auto Platform YAML"]
```

## Mục Tiêu

- Tự động hóa quá trình phân tích tài liệu và sinh test case.
- Chuẩn hóa flow nghiệp vụ thành dữ liệu machine-readable.
- Sinh QA test scenarios ở mức logic.
- Chuyển từng scenario thành YAML automation script cho Mobile Auto Platform.
- Lưu vết từng lần chạy agent để có thể xem lịch sử, commit version, kiểm tra stale downstream và partial rerun.

## Kiến Trúc Tổng Quan

Repo gồm 3 phần chính:

- `backend`: Express API, workflow orchestration, Supabase persistence.
- `frontend`: Vite React UI cho document management, flow analysis, test scenarios và YAML export.
- `agents`: FastAPI/LangGraph-style agent service chạy Agent 1/2/3.

Backend là orchestrator chính. Frontend gọi backend, backend tạo `tasks`, gọi agents service qua SSE, rồi lưu output chi tiết vào `agent_artifacts`.

## Agents Pipeline

![Flow V1](docs/flow/flow_v1.png)

## Agent 1: Flow Extraction

Agent 1 đọc nội dung tài liệu đã upload và chuẩn hóa thành UX flows.

Input runtime:

- `project_id`
- `document_ids`
- optional `prompt_profile`
- optional `feedback_prompt`

Backend đọc nội dung document qua `DocumentService.getContent`, nối nội dung theo thứ tự người dùng chọn, rồi gửi sang agents service:

```json
{
  "raw_text": "...",
  "prompt_profile": "...",
  "feedback_prompt": "..."
}
```

Output chính:

- `flow` artifacts: mỗi flow là một row trong `agent_artifacts`
- `raw_markdown` artifact: markdown thô từ Agent 1

Agent 1 không sinh test case và không thêm expected result.

## Agent 2: Test Scenario Generation

Agent 2 đọc output của Agent 1 và sinh manual QA test scenarios.

Input runtime:

- Agent 1 `flow` artifacts
- optional `feedback_prompt`
- optional `selected_flow_names` khi partial rerun
- optional `previous_task_id` khi merge lại các flow không rerun

Output chính:

- `scenario` artifacts: mỗi scenario là một row trong `agent_artifacts`

Scenario thường có:

- `id`
- `name`
- `priority`
- `type`
- `preconditions`
- `steps`
- `test_data`
- `expected_outcome`
- `flow_name`
- `feature_name`

Agent 2 thiết kế logic test, nhưng không viết UI selector hoặc automation action cụ thể.

## Agent 3: TestScript Generation

## 🔐 Tạo tài khoản Admin (lần đầu)

Admin đầu tiên phải được tạo thủ công vào database vì API tạo admin yêu cầu JWT của admin đã tồn tại.

**Bước 1** — Tạo bcrypt hash cho password (salt=12):

```bash
cd backend
node -e "require('bcryptjs').hash('YOUR_PASSWORD', 12).then(h => console.log(h))"
```

**Bước 2** — Chạy SQL trong Supabase Dashboard → SQL Editor:

```sql
INSERT INTO admin_users (email, password_hash, full_name, is_active)
VALUES (
  'admin@example.com',
  '$2a$12$...hash_tu_buoc_1...',
  'Super Admin',
  true
);
```

**Bước 3** — Đăng nhập để lấy JWT:

```bash
curl -X POST http://localhost:3000/api/v1/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"YOUR_PASSWORD"}'
```

Các admin tiếp theo tạo qua `POST /api/v1/admin/admins` với JWT ở trên.

---

## Weekly Journal

Agent 3 đọc scenario artifacts từ Agent 2 và sinh YAML automation scripts.

Default framework/type hiện tại là:

[`Mobile Auto Platform`](https://mobile-auto-fe.vercel.app/)

Input runtime:

- Agent 2 `scenario` artifacts
- `framework`, mặc định `Mobile Auto Platform`
- optional `feedback_prompt`
- optional `selected_scenario_ids` khi partial rerun
- optional `previous_task_id` khi merge lại YAML không rerun

Output chính:

- `yaml` artifacts: mỗi YAML file là một row trong `agent_artifacts`
- YAML content nằm trong `content_text`
- filename/framework metadata nằm trong `content_json`

Agent 3 chỉ translate scenario thành executable YAML, không thiết kế thêm test logic mới.

## Workflow API Chính

Base path backend:

```txt
/api/v1
```

Các endpoint workflow:

| Method | Path                               | Mục đích                                       |
| ------ | ---------------------------------- | ---------------------------------------------- |
| `POST` | `/workflows/extract-flows`         | Chạy Agent 1                                   |
| `POST` | `/workflows/generate-testcases`    | Chạy Agent 2                                   |
| `POST` | `/workflows/generate-automation`   | Chạy Agent 3                                   |
| `GET`  | `/workflows/status/:task_id`       | Subscribe SSE progress                         |
| `GET`  | `/workflows/tasks/:task_id`        | Lấy task, artifacts và compatibility testcases |
| `POST` | `/workflows/tasks/:task_id/commit` | Commit một draft task                          |
| `GET`  | `/workflows/staleness`             | Kiểm tra stale state                           |

## Local Development

Chạy bằng Docker Compose:

```bash
docker compose up --build
```

Ports mặc định:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`
- Agents: `http://localhost:8000`

Các lệnh kiểm tra thường dùng:

```bash
cd backend
npm test -- --runInBand

cd ../frontend
npm run typecheck
npm run build
```
