# Project API Contract: Mobile Auto Testcase Generator

Tài liệu này xác định giao thức giao tiếp (API Interface) chuẩn hóa giữa 3 phân hệ chính: **Frontend (FE)**, **Backend (BE)**, và **Agents (Core AI)**.

Với việc có "Human in the loop" ở Tab 1 (Giải quyết Unknowns), hệ thống được thiết kế theo hướng Async (Bất đồng bộ) kết hợp SSE/WebSocket để báo cáo Real-time status từ Agents.

---

## Phần 1: Giao tiếp Frontend (FE) ⟷ Backend (BE)

Flow API chuẩn cho UI làm việc với Server Quản trị (Gateway).

### 1.1 Quản lý tài liệu (Document Management)

#### `POST /api/v1/documents/upload`
- **Mục đích:** FE upload file tài liệu gốc lên BE.
- **Request:** `multipart/form-data` (file: `Binary`, folder_id: `String`).
- **Response:**
  ```json
  {
    "status": "success",
    "data": {
      "document_id": "doc_123456",
      "file_name": "PRD_Checkout.pdf",
      "file_type": "application/pdf"
    }
  }
  ```

### 1.2 Agent 1 - Trích xuất UX Flows (Tab 1)

#### `POST /api/v1/workflows/extract-flows`
- **Mục đích:** Kích hoạt Agent 1 xử lý một document. Call này có thể mất thời gian, BE sẽ phản hồi ngay để FE listen SSE.
- **Request:** (JSON)
  ```json
  {
    "document_id": "doc_123456",
    "prompt_profile": "extraction_v4.md"
  }
  ```
- **Response:**
  ```json
  {
    "task_id": "task_abc",
    "status": "processing"
  }
  ```

#### `GET /api/v1/workflows/status/:task_id` (Server-Sent Events - SSE)
- **Mục đích:** Trả về luồng "suy nghĩ" (Thinking) và trạng thái hiện tại của Agent để vẽ Log Terminal bên FE.
- **Output Streaming Format:**
  ```text
  event: progress
  data: {"step": "parser", "log": "🛠 Tool: PDF Extractor initialized..."}
  
  event: completed
  data: {"feature_name": "...", "flows": [...], "unknowns": [...]} 
  ```

#### `POST /api/v1/workflows/resolve-unknowns`
- **Mục đích:** Báo cáo phản hồi từ BA/QC cho những dữ liệu "unknowns" để Agent 1 fix lại file JSON. (Đây là tính năng Ambiguity Resolver).
- **Request:** (JSON)
  ```json
  {
    "task_id": "task_abc",
    "resolutions": [
      {
        "unknown_text": "What happens if back button is pressed?",
        "user_feedback": "Go to Home Screen without saving."
      }
    ]
  }
  ```

### 1.3 Agent 2 & Agent 3 - Sinh Scenarios & Automation Code

#### `POST /api/v1/workflows/generate-testcases` (Thực thi Agent 2)
- **Mục đích:** Render JSON Flow từ Agent 1 thành tập QA Manual Scenarios.
- **Request:** `{ "task_id": "task_abc" }`
- **Response:** Trả về Markdown data của Agent 2 qua giao thức Streaming/SSE.

#### `POST /api/v1/workflows/generate-automation` (Thực thi Agent 3)
- **Mục đích:** Chuyển hóa Logic Testcases sang YAML Auto Code. Bắn lại FE.
- **Request:** `{ "task_id": "task_abc" }`
- **Response:** `{ "status": "success", "yaml_files": [{"filename": "login.yaml", "content": "..."}] }`

---

## Phần 2: Giao tiếp Backend (BE) ⟷ Agents Python Server

Phân hệ Agents chạy trong Python (FastAPI wrap quanh LangGraph). Nó thuần xử lý LLM và không có cơ sở dữ liệu.

* **Base URL:** `http://localhost:8000` (FastAPI)

### 2.1 Khởi chạy sơ đồ Graph (Execute Graph)

#### `POST /v1/agent/run`
- **Mục đích:** BE truyền Node Context (gồm text tài liệu, lịch sử) vào cho LangGraph bắt đầu node đầu tiên.
- **Request:**
  ```json
  {
    "session_id": "task_abc",
    "node_target": "agent_1_extraction",
    "context": {
      "raw_text": "...nội dung bóc vỏ từ PDF...",
      "resolutions": [] 
    }
  }
  ```
- **Response:** Trả về Chunking JSON (Streaming). Kết cấu Output phụ thuộc hoàn toàn vào Node. Nếu vào node `agent_1_extraction` thì sẽ rập khuôn Output JSON Pydantic như `system_promts/agent_1.txt` quy định.

### 2.2 Streaming Agent Traces
Vì LangGraph bắn ra các "State Updates", API này có thể dùng WebSockets `ws://localhost:8000/v1/agent/stream/:session_id` để BE hứng các Log (ví dụ: `LLM Tool Called: extract_pdf`) rồi BE format lại để đẩy cho Frontend xem (phần Log Execution dưới gầm giao diện).
