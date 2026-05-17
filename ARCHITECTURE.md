# Cấu trúc Kiến trúc (Architecture)

Tài liệu này mô tả chi tiết kiến trúc của hệ thống **Mobile Auto Testcase Generator**.

## 1. Tổng quan hệ thống (High-Level Architecture)

Hệ thống được thiết kế theo kiến trúc Microservices tinh gọn, bao gồm 3 thành phần chính giao tiếp với nhau qua REST API và SSE (Server-Sent Events).

```mermaid
graph TD
    Client[Client Browser / React UI] -->|HTTPS| Proxy[Nginx Reverse Proxy]
    Proxy -->|Routing| FE[Frontend Vite]
    Proxy -->|REST / SSE| BE[Backend Node.js]
    Proxy -->|REST| Agents[Python Agents Service]
    
    BE <-->|Read/Write| DB[(Supabase PostgreSQL)]
    BE <-->|Upload/Download| Storage[(Supabase Storage)]
    
    BE -->|Trigger Task & Stream Output| Agents
    Agents -->|LLM Calls| LLM[OpenAI / Gemini / Local LLM]
```

## 2. Các thành phần chính

### 2.1. Frontend (React + TypeScript)
- **Tech stack:** React 18, TypeScript, Vite, Tailwind CSS v4, Zustand.
- **Nhiệm vụ:**
  - Quản lý tài liệu (upload, preview PDF/DOCX/MD).
  - Quản lý Pipeline (kích hoạt Agent 1, 2, 3).
  - Nhận và render luồng dữ liệu thời gian thực qua **SSE (Server-Sent Events)** để tránh timeout đối với các tác vụ AI chạy lâu.
  - Quản lý trạng thái bằng **Zustand**, đồng bộ hóa `task_id` đang active để khôi phục phiên làm việc khi reload (Session Restore).

### 2.2. Backend (Node.js + Express)
- **Tech stack:** Node.js, Express, Supabase SDK.
- **Nhiệm vụ:**
  - Đóng vai trò là Gateway & Orchestrator.
  - Phân quyền (Roles) và giới hạn tài nguyên (Credits/Quota).
  - Cung cấp API để lưu trữ trạng thái Task (Draft/Committed).
  - Giao tiếp với Supabase để thao tác với CSDL PostgreSQL và Object Storage.
  - Forward yêu cầu từ Frontend tới Agents Service và trả về output dưới dạng stream.

### 2.3. Agents Service (Python + FastAPI)
- **Tech stack:** Python 3.11, FastAPI, LangChain.
- **Nhiệm vụ:**
  - **Agent 1 (Flow Normalization):** Đọc file text, chuẩn hóa thành các luồng người dùng (User Flows).
  - **Agent 2 (Test Scenario Design):** Thiết kế kịch bản kiểm thử (Happy path, Negative, Edge cases) sử dụng thuật toán **Segmented Loop** (chia nhỏ flow để tránh tràn bộ nhớ token).
  - **Agent 3 (YAML Generation):** Chuyển đổi kịch bản sang mã AutoMobile YAML có thể thực thi.
- Xử lý LLM logic và parsing JSON.

## 3. Data Flow (Luồng dữ liệu Pipeline)

Hệ thống áp dụng mô hình **Stateful Pipeline có sự tham gia của con người (HITL)**:

```mermaid
sequenceDiagram
    participant U as User
    participant BE as Backend
    participant DB as Supabase
    participant A1 as Agent 1
    participant A2 as Agent 2

    U->>BE: Chọn file & Gọi Agent 1
    BE->>DB: Tạo Task mới (Status: Processing)
    BE->>A1: Truyền content (REST)
    A1-->>BE: Stream JSON output (SSE)
    BE-->>U: Stream UI Real-time
    A1->>BE: Trả về kết quả cuối (Completed)
    BE->>DB: Lưu Output Hash & Trạng thái Draft
    
    U->>BE: Xác nhận (Commit) kết quả
    BE->>DB: Đổi trạng thái thành Committed
    
    U->>BE: Gọi Agent 2
    BE->>A2: Truyền Output của Agent 1
    A2-->>U: Stream tiến trình...
```

## 4. Quyết định Kiến trúc (ADRs - Architecture Decision Records)

Vui lòng tham khảo file `WORKLOG.md` để xem danh sách đầy đủ 6 ADRs quan trọng nhất, bao gồm:
1. Chọn kiến trúc 3-Agent tuần tự.
2. Ép kiểu JSON-First Output cho mọi Agent.
3. Sử dụng Segmented Loop tránh Token Overflow.
4. Supabase làm DB chính.
5. Sử dụng SSE thay cho WebSockets.
6. Tối ưu Multi-stage Docker build cho host-machine LLM.
