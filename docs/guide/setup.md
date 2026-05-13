# Hướng dẫn Setup Dự án

Mobile Auto Testcase Generator — hướng dẫn cài đặt và chạy toàn bộ 3 phân hệ: **Backend**, **Agents**, **Frontend**.

---

## Mục lục

1. [Yêu cầu hệ thống](#yêu-cầu-hệ-thống)
2. [Supabase Setup (Database + Storage)](#1-supabase-setup)
3. [Backend Setup (Node.js)](#2-backend-setup-nodejs)
4. [Agents Setup (Python + LangGraph)](#3-agents-setup-python--langgraph)
5. [Frontend Setup](#4-frontend-setup)
6. [Chạy toàn bộ hệ thống](#chạy-toàn-bộ-hệ-thống)
7. [Troubleshooting](#troubleshooting)

---

## Yêu cầu hệ thống

| Tool    | Version tối thiểu |
| ------- | ----------------- |
| Node.js | 18+               |
| Python  | 3.11+             |
| npm     | 9+                |
| pip     | 23+               |

---

## 1. Supabase Setup

### 1.1. Tạo Supabase Project

1. Truy cập https://supabase.com/dashboard
2. Click **New Project**
3. Chọn Organization, đặt tên project, chọn region gần bạn
4. Đặt password cho database → **Create new project**

### 1.2. Lấy API Keys

Vào **Settings → API** trong project dashboard:

| Biến env                   | Lấy ở đâu                                          |
| -------------------------- | -------------------------------------------------- |
| `SUPABASE_URL`             | **Project URL** (dạng `https://xxxxx.supabase.co`) |
| `SUPABASE_PUBLISHABLE_KEY` | **Publishable key** (`sb_publishable_...`)         |
| `SUPABASE_SECRET_KEY`      | **Secret key** (`sb_secret_...`)                   |

> ⚠️ Backend dùng **Secret key** cho DB/storage server-side — key có quyền bypass RLS. **Không bao giờ expose ra frontend.**

### 1.3. Tạo bảng SQL

Vào **SQL Editor** → **New query** → paste và **Run**:

```sql
-- Documents table
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  folder_id TEXT,
  status TEXT DEFAULT 'uploaded',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tasks table
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES documents(id),
  type TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  prompt_profile TEXT,
  result JSONB,
  error TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Testcases table
CREATE TABLE IF NOT EXISTS testcases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES tasks(id),
  feature_name TEXT NOT NULL,
  flow_name TEXT NOT NULL,
  scenario_data JSONB,
  automation_yaml TEXT,
  yaml_filename TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_tasks_document_id ON tasks(document_id);
CREATE INDEX IF NOT EXISTS idx_testcases_task_id ON testcases(task_id);
```

### 1.4. Tạo Storage Bucket

1. Vào **Storage** (menu trái)
2. **Create bucket**
3. Đặt tên: `documents`
4. **Public**: **No** (private bucket)
5. **Create**

---

## 2. Backend Setup (Node.js)

### 2.1. Cài đặt

```bash
cd backend
npm install
```

### 2.2. Cấu hình .env

Copy file mẫu và điền thông tin:

```bash
cp .env.example .env
```

Mở `backend/.env`:

```env
# Server
PORT=3000
NODE_ENV=development

# Supabase (bắt buộc)
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_<your-publishable-key>
SUPABASE_SECRET_KEY=sb_secret_<your-secret-key>
SUPABASE_STORAGE_BUCKET=documents

# AI Agents
AGENTS_BASE_URL=http://localhost:8000

# Upload limits (bytes)
MAX_FILE_SIZE=10485760
```

Tạo tài khoản Admin

```bash
cd backend
npm run admin:create -- admin@example.com YOUR_PASSWORD "Super Admin"
```

---

### 2.3. Chạy server

```bash
# Development (hot-reload)
npm run dev

# Production
npm start
```

Server chạy tại: **http://localhost:3000**

Kiểm tra: `curl http://localhost:3000/health`

---

## 3. Agents Setup (Python + LangGraph)

### 3.1. Tạo virtual environment

```bash
cd agents

# Windows
python -m venv venv
venv\Scripts\activate

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
```

### 3.2. Cài đặt dependencies

```bash
pip install -r requirements.txt
```

### 3.3. Cấu hình .env

```bash
cp .env.example .env
```

Mở `agents/.env`:

```env
# Custom LLM Provider (OpenAI-compatible API)
OPENAI_API_KEY=
OPENAI_API_BASE=http://localhost:20128/v1
DEFAULT_MODEL=kr/claude-sonnet-4.5

# Server
PORT=8000
HOST=0.0.0.0
```

> 💡 `OPENAI_API_KEY` có thể để rỗng nếu provider không yêu cầu. `OPENAI_API_BASE` trỏ tới endpoint tương thích OpenAI API của bạn.

### 3.4. Chạy server

```bash
python main.py
```

Hoặc dùng uvicorn trực tiếp:

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Server chạy tại: **http://localhost:8000**

Kiểm tra: `curl http://localhost:8000/health`

API Docs (Swagger): **http://localhost:8000/docs**

---

## 4. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend chạy tại: **http://localhost:5173** (hoặc port Vite hiển thị)

---

## Chạy toàn bộ hệ thống

Mở **3 terminal** song song:

| Terminal     | Thư mục     | Lệnh             | Port |
| ------------ | ----------- | ---------------- | ---- |
| 1 — Backend  | `backend/`  | `npm run dev`    | 3000 |
| 2 — Agents   | `agents/`   | `python main.py` | 8000 |
| 3 — Frontend | `frontend/` | `npm run dev`    | 5173 |

### Flow dữ liệu

```
Frontend (5173)
    ↓ HTTP
Backend (3000)  ←→  Supabase (DB + Storage)
    ↓ HTTP
Agents (8000)   ←→  OpenAI API
    ↑ SSE stream
Backend (3000)
    ↑ SSE
Frontend (5173)
```

---

## Cấu trúc thư mục Agents

```
agents/
├── main.py                     # FastAPI server + endpoints
├── requirements.txt
├── .env / .env.example
└── src/
    ├── schemas/                # Pydantic models (I/O contracts)
    │   └── __init__.py
    ├── prompts/                # System prompts (dễ tune/edit)
    │   └── __init__.py
    ├── agents/
    │   ├── automobile_gen_agent.py   # Agent 1 — UX Flow Extraction
    │   ├── qa_logic_agent.py         # Agent 2 — QA Scenario Generation
    │   └── scenario_agent.py         # Agent 3 — Automation Code
    ├── workflows/
    │   └── main_pipeline.py          # LangGraph graph (nodes + routing)
    └── utils/
        └── __init__.py
```

---

## Troubleshooting

### Backend không kết nối được Supabase

- Kiểm tra `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` và `SUPABASE_SECRET_KEY` trong `.env`
- Đảm bảo đã chạy SQL tạo bảng
- Kiểm tra firewall không chặn kết nối tới `supabase.co`

### Agents báo lỗi LLM API

- Kiểm tra `OPENAI_API_BASE` đúng URL (phải có `/v1` ở cuối)
- Kiểm tra `DEFAULT_MODEL` có sẵn trên provider
- Nếu provider yêu cầu API key, điền vào `OPENAI_API_KEY`
- Test: `curl http://localhost:20128/v1/models`

### Backend không gọi được Agents

- Đảm bảo Agents server đang chạy tại `http://localhost:8000`
- Kiểm tra `AGENTS_BASE_URL` trong `backend/.env`
- Test: `curl http://localhost:8000/health`

### SSE không streaming

- Đảm bảo response header `X-Accel-Buffering: no` được set
- Nginx (nếu dùng): thêm `proxy_buffering off;`
- Kiểm tra network proxy không buffer SSE

### Multer deprecation warning

- Multer 1.x có cảnh báo bảo mật, đã ghi nhận
- Sẽ upgrade lên 2.x trong bản cập nhật tới
