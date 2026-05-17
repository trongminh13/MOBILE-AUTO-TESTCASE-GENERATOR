# Cấu trúc Kiến trúc (Architecture)

Tài liệu này mô tả chi tiết kiến trúc của hệ thống **Mobile Auto Testcase Generator**.

## 1. Tổng quan hệ thống (High-Level Architecture)

Hệ thống được thiết kế theo kiến trúc Microservices tinh gọn, bao gồm 3 thành phần chính giao tiếp với nhau qua REST API và SSE (Server-Sent Events).

[![](https://mermaid.ink/img/pako:eNptkttum0AQhl9ltBdVI9mOOdhgVFUKttNEchM3kFQq-GJrJnhr2EXLktg1fvcuYFfpgQuYGf5v5meWA1mLBIlHUkmLDYSzmIO-phlDrqLuAb4UryVKuIQHpGsFj7cr6Pc_1jdhuAxqWEqx20d3KeM7LXhBWWJXW3XN2rgFHkSlGE9ruJ5H11JwhTyBJ6bwX-U8CPW8IJjX4M8jn663jfZOmx38KP8rr-Eq1W7LaLlXG8FPGQQoX9j6PKG7-3P40GJIk8uvUhuoYeZH74OqoN9pY1-UKpUYfFlcrP5EHotMaGgmXnkT1BAoIWmKb-BT5eLvkQ0eSpamepUhLbfwTksl0hzuK1VU6vwBHXCy30CLxWeY0iwra9BhdF8gv7rV2_mEOeOsWRNmz_0b7bl5vyI9fZosIZ6SFfZIjjKnTUoOTeeYqA3mGBNPhwmV25jE_KiZgvJvQuRnTIoq3RDvmWalzqoioQpnjOr_JP9dlfpMUE5FxRXx7JHdNiHegeyI55oD23IMdzx0DdceuWaP7InnWANj5Fi2YzvW0HLG42OP_GynDgeubU5GE9NwJ8bEdczjL9pM05g?type=png)](https://mermaid.ai/live/edit#pako:eNptkttum0AQhl9ltBdVI9mOOdhgVFUKttNEchM3kFQq-GJrJnhr2EXLktg1fvcuYFfpgQuYGf5v5meWA1mLBIlHUkmLDYSzmIO-phlDrqLuAb4UryVKuIQHpGsFj7cr6Pc_1jdhuAxqWEqx20d3KeM7LXhBWWJXW3XN2rgFHkSlGE9ruJ5H11JwhTyBJ6bwX-U8CPW8IJjX4M8jn663jfZOmx38KP8rr-Eq1W7LaLlXG8FPGQQoX9j6PKG7-3P40GJIk8uvUhuoYeZH74OqoN9pY1-UKpUYfFlcrP5EHotMaGgmXnkT1BAoIWmKb-BT5eLvkQ0eSpamepUhLbfwTksl0hzuK1VU6vwBHXCy30CLxWeY0iwra9BhdF8gv7rV2_mEOeOsWRNmz_0b7bl5vyI9fZosIZ6SFfZIjjKnTUoOTeeYqA3mGBNPhwmV25jE_KiZgvJvQuRnTIoq3RDvmWalzqoioQpnjOr_JP9dlfpMUE5FxRXx7JHdNiHegeyI55oD23IMdzx0DdceuWaP7InnWANj5Fi2YzvW0HLG42OP_GynDgeubU5GE9NwJ8bEdczjL9pM05g)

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

[![](https://mermaid.ink/img/pako:eNptU02P0zAQ_SsjH9BWaqMmTTZNDis1bcWHEIs2jYRQLyZxE6uNk3VsxFL1wA9AggMnLlQcuIDEuTlwKOJ_5J_gtN1uu90cIs-8ee-Nx_YchVlEkIsKci0JC8mA4pjjdMxAfTnmgoY0x0xAALiAoCD8FPKGNebhcEpYdAoPvBr2ZY7f4IKc4j29xnsxUWv9Adi4g40x2xYErYsLb-hCP6nKjwwmdEbgETxWAT1W8oaqcuC5MKpWywxGuJhCWpVfKZz5AgtZuPCSZyEpCsrixgGnpysOlzdV-YFBmDFRi55dDf3Rrqqnt3ZN-IITnMIz__IFZFLkUhX6_vBOTdUF-7LgKVwRPGsJmpK90lZoxKvVd3irLGFarf4IuJZ1IpRV-Vk13M_SfEYEiRr39vb8328Jl1vnJ7hI1ChqqSWLQSTrJYUBxxOxJR3P79V6GQJLqtUvttFPqWgcet8z-vupKr9QEEfi6v-NJbBlq-4e8jk8GeNwysbBlHc7CKvyBz4-xZ5xPENBVYtM9bH-yRJN01ATxZxGyBVckiZKCU9xHaJ5zR8jkRA1bOSqZYT5dIzGbKE46n69zrL0lsYzGSfIneBZoSKZR1jcvod9lqsrTng_k0wg13SMjQhy5-gdcnXzXDM7ttF2bKNjWt1uE93U2bamW3bH6lqOrTt2Z9FE7zeuba1rGo7lGIal27Z9bjqL_2eRMpg?type=png)](https://mermaid.ai/live/edit#pako:eNptU02P0zAQ_SsjH9BWaqMmTTZNDis1bcWHEIs2jYRQLyZxE6uNk3VsxFL1wA9AggMnLlQcuIDEuTlwKOJ_5J_gtN1uu90cIs-8ee-Nx_YchVlEkIsKci0JC8mA4pjjdMxAfTnmgoY0x0xAALiAoCD8FPKGNebhcEpYdAoPvBr2ZY7f4IKc4j29xnsxUWv9Adi4g40x2xYErYsLb-hCP6nKjwwmdEbgETxWAT1W8oaqcuC5MKpWywxGuJhCWpVfKZz5AgtZuPCSZyEpCsrixgGnpysOlzdV-YFBmDFRi55dDf3Rrqqnt3ZN-IITnMIz__IFZFLkUhX6_vBOTdUF-7LgKVwRPGsJmpK90lZoxKvVd3irLGFarf4IuJZ1IpRV-Vk13M_SfEYEiRr39vb8328Jl1vnJ7hI1ChqqSWLQSTrJYUBxxOxJR3P79V6GQJLqtUvttFPqWgcet8z-vupKr9QEEfi6v-NJbBlq-4e8jk8GeNwysbBlHc7CKvyBz4-xZ5xPENBVYtM9bH-yRJN01ATxZxGyBVckiZKCU9xHaJ5zR8jkRA1bOSqZYT5dIzGbKE46n69zrL0lsYzGSfIneBZoSKZR1jcvod9lqsrTng_k0wg13SMjQhy5-gdcnXzXDM7ttF2bKNjWt1uE93U2bamW3bH6lqOrTt2Z9FE7zeuba1rGo7lGIal27Z9bjqL_2eRMpg)

## 4. Quyết định Kiến trúc (ADRs - Architecture Decision Records)

Vui lòng tham khảo file `WORKLOG.md` để xem danh sách đầy đủ 6 ADRs quan trọng nhất, bao gồm:
1. Chọn kiến trúc 3-Agent tuần tự.
2. Ép kiểu JSON-First Output cho mọi Agent.
3. Sử dụng Segmented Loop tránh Token Overflow.
4. Supabase làm DB chính.
5. Sử dụng SSE thay cho WebSockets.
6. Tối ưu Multi-stage Docker build cho host-machine LLM.
