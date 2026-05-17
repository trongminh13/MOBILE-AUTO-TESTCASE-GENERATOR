# Mobile Auto Testcase Generator

Nền tảng multi-agent AI hỗ trợ chuyển đổi tài liệu sản phẩm thành UX flows, QA test scenarios và YAML automation scripts cho mobile testing. Dự án giúp QA/Product team rút ngắn thời gian phân tích yêu cầu, chuẩn hóa test logic, theo dõi lịch sử chạy agent và viết lại test hồi quy từng phần khi tài liệu thay đổi. Hệ thống gồm frontend quản lý project/tài liệu, backend orchestration, Supabase persistence và pipeline 3 agent có observability qua Langfuse.

## Link Nhanh Cho BGK

- **Live URL:** [a20-app-155.duckdns.org](https://a20-app-155.duckdns.org/)
- **Video Demo:** [YouTube](https://www.youtube.com/watch?v=P_6LTkgXI-M)
- **Pitch Deck:** [Google Slides](https://docs.google.com/presentation/d/1-DZR6atpklafEUm-ammYmskTcD5a7Iph/edit?usp=sharing&ouid=106758779236728638590&rtpof=true&sd=true)
- **Hướng dẫn cài đặt:** [docs/guide/setup.md](docs/guide/setup.md)

## Tính Năng Chính

- Landing page giới thiệu sản phẩm và điều hướng vào app.
- Xác thực người dùng bằng email/password, OAuth, reset password và update password.
- Hồ sơ người dùng: tạo/cập nhật thông tin cá nhân, upload avatar.
- Quản lý project, folder và cây tài liệu theo workspace.
- Upload, preview, đọc nội dung, đổi tên, di chuyển và xóa tài liệu.
- Phân quyền project theo vai trò owner/admin/editor/viewer.
- Mời thành viên vào project và xử lý invitation.
- Agent 1 trích xuất UX flows từ tài liệu sản phẩm.
- Agent 2 sinh QA test scenarios theo flow, gồm happy/negative/edge cases.
- Agent 3 sinh YAML automation script cho Mobile Auto Platform.
- Theo dõi tiến trình agent real-time qua SSE, lưu lịch sử task và artifact.
- Versioning pipeline: commit output, kiểm tra stale downstream và partial rerun.
- Export YAML theo flow/scenario để dùng cho mobile automation.
- Quản lý quota/credits, plan Free/Pro và trang nâng cấp gói.
- Admin console: dashboard, funnel analytics, quản lý user, plan, suspend và reset credits.
- Lưu trữ dữ liệu bằng Supabase PostgreSQL và Supabase Object Storage.
- Observability với Langfuse trace cho các lần chạy agent.
- Giao diện đa ngôn ngữ Việt/Anh.

Pipeline hiện tại gồm 3 stage:

[![](https://mermaid.ink/img/pako:eNpVzU1PwzAMBuC_YvncjSZdv3JAmijjwgENuLByiFqvq1iTyU3FYNp_J13FBDe_zvs4J6xsTahwu7ef1U6zg8d1aQCKTYlP6wJu4LUnhpV_9nNBfdsYqG01dGRcX-I7zGa3sBS-vmz8CoSCFWk3MAWTuj861pVrrfHt8fRSTEZejVTwQr2D54qM5tbCAxli_dfIyURXEylf5_bg-sn-Ixhgw22NyvFAAXbEnR4jnsZjJboddVSi8mOt-aPE0py9OWjzZm33y9gOzQ7VVu97n4ZDrR0VrW5Yd9ctk6mJ7-xgHKqFiMLLFVQnPI55HsVxLPJIpOkiyfMkwC9UMsnmWShEnMskFXEozwF-X_4N51kmhAzDLE5FIhdpcv4BVzp_3A?type=png)](https://mermaid.ai/live/edit#pako:eNpVzU1PwzAMBuC_YvncjSZdv3JAmijjwgENuLByiFqvq1iTyU3FYNp_J13FBDe_zvs4J6xsTahwu7ef1U6zg8d1aQCKTYlP6wJu4LUnhpV_9nNBfdsYqG01dGRcX-I7zGa3sBS-vmz8CoSCFWk3MAWTuj861pVrrfHt8fRSTEZejVTwQr2D54qM5tbCAxli_dfIyURXEylf5_bg-sn-Ixhgw22NyvFAAXbEnR4jnsZjJboddVSi8mOt-aPE0py9OWjzZm33y9gOzQ7VVu97n4ZDrR0VrW5Yd9ctk6mJ7-xgHKqFiMLLFVQnPI55HsVxLPJIpOkiyfMkwC9UMsnmWShEnMskFXEozwF-X_4N51kmhAzDLE5FIhdpcv4BVzp_3A)

## Mục Tiêu

- Tự động hóa quá trình phân tích tài liệu và sinh test case.
- Chuẩn hóa flow nghiệp vụ thành dữ liệu machine-readable.
- Sinh QA test scenarios ở mức logic.
- Chuyển từng scenario thành YAML automation script cho Mobile Auto Platform.
- Lưu vết từng lần chạy agent để có thể xem lịch sử, commit version, kiểm tra stale downstream và partial rerun.

## Kiến Trúc Tổng Quan

Repo gồm 3 phần chính :

- `backend`: Express API, workflow orchestration, Supabase persistence.
- `frontend`: Vite React UI cho document management, flow analysis, test scenarios và YAML export.
- `agents`: FastAPI/LangGraph-style agent service chạy Agent 1/2/3.

Backend là orchestrator chính. Frontend gọi backend, backend tạo `tasks`, gọi agents service qua SSE, rồi lưu output chi tiết vào `agent_artifacts`.

[![](https://mermaid.ink/img/pako:eNqFUstu2zAQ_JUFr1X8lGRZKAK4bVIECNDEQlGgVQ9raS0Ltkh1STZJHf97SUlxcmov5HI1MztD6igKVZJIxfagHoodsoHbdS4BrCb-kYuvbsvFz1z63paVNCRL178eyvcbHl-uCQsDq7btkAAbLPY97ENfdairx5ZJa1jd3cA7-MLFjrRhNIoHGlYkjXasVVd0pGtnC8Zwv3JLVnDdGg2fSQ6McuPQmW1xg5o6_J3SpmLK7m_djMxpO9Gzf58JLi4un7tcGtA7fj7HehtxgHmvTL-sc6q9YHYFti3RkPbEIeebyANtbSWsbqCtWzrUkjy2D_cac0BmhgmbWlZujLYH8x9dwnL8wLUhKFVhGy8UgEG9d5t7u3rrHqKTKDf9_byMwd9UgjOO_9T_pnjvfwTQBo31iZU1re0lX69JBKLiuhSpYUuBaIgb9Edx9JK5MDtqXOjUlSXyPhe5PDlOi_K7Us0LjZWtdiLd4kG7U3-tn2qsGJtzl9084o_KSiPS-SKOOhWRHsWjSOPpaBlOojgMQ78kszAQTyKdLaJRmCym03g-TZLJMolOgfjTDZ6Mkmg5i_2XZRzF88Xs9Belof3c?type=png)](https://mermaid.ai/live/edit#pako:eNqFUstu2zAQ_JUFr1X8lGRZKAK4bVIECNDEQlGgVQ9raS0Ltkh1STZJHf97SUlxcmov5HI1MztD6igKVZJIxfagHoodsoHbdS4BrCb-kYuvbsvFz1z63paVNCRL178eyvcbHl-uCQsDq7btkAAbLPY97ENfdairx5ZJa1jd3cA7-MLFjrRhNIoHGlYkjXasVVd0pGtnC8Zwv3JLVnDdGg2fSQ6McuPQmW1xg5o6_J3SpmLK7m_djMxpO9Gzf58JLi4un7tcGtA7fj7HehtxgHmvTL-sc6q9YHYFti3RkPbEIeebyANtbSWsbqCtWzrUkjy2D_cac0BmhgmbWlZujLYH8x9dwnL8wLUhKFVhGy8UgEG9d5t7u3rrHqKTKDf9_byMwd9UgjOO_9T_pnjvfwTQBo31iZU1re0lX69JBKLiuhSpYUuBaIgb9Edx9JK5MDtqXOjUlSXyPhe5PDlOi_K7Us0LjZWtdiLd4kG7U3-tn2qsGJtzl9084o_KSiPS-SKOOhWRHsWjSOPpaBlOojgMQ78kszAQTyKdLaJRmCym03g-TZLJMolOgfjTDZ6Mkmg5i_2XZRzF88Xs9Belof3c)

## Tracing

Dự án tích hợp Langfuse để theo dõi các lần chạy agent trong pipeline. Mỗi task có thể được gắn với trace theo `session_id`, `project_id`, `user_id` và upstream run, giúp team xem lại prompt, model response, tool/LLM calls, latency và trạng thái lỗi của từng stage Agent 1/2/3. Backend lưu metadata observability như `trace_id`, `trace_url`, model và thời gian chạy vào task; frontend dùng các thông tin này để mở nhanh trace khi cần debug hoặc phân tích lịch sử chạy.

## Agents Pipeline and HITL

![Flow V1](docs/flow/flow_v2.png)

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

## UI/UX Design System

Mặc dù dự án không dùng Storybook để quản lý UI component độc lập do ưu tiên tốc độ phát triển, toàn bộ thiết kế giao diện (UI) và trải nghiệm người dùng (UX) đều đạt chuẩn **Production-grade Enterprise SaaS**:
- **Design System nội bộ:** Giao diện được thiết kế nhất quán với Tailwind CSS v4, sử dụng Dark theme, Glassmorphism và layout Resizable (có thể thay đổi kích thước các panel).
- **Thiết kế lưu vết (Snapshots):** Các bản thiết kế và ảnh chụp giao diện được lưu tại `frontend/docs/design/` nhằm tham chiếu.
- **Micro-interactions:** Sử dụng Framer Motion cho các hoạt ảnh mượt mà, kết hợp với Skeleton Loading và SSE streaming tiến trình AI trực quan để tạo cảm giác thời gian thực.

## Tech Stack

| Layer              | Công nghệ                                                     |
| ------------------ | ------------------------------------------------------------- |
| Frontend           | React 18, TypeScript, Vite, Zustand, Tailwind CSS v4, i18next |
| Backend            | Node.js, Express, Supabase JS SDK                             |
| AI Agents          | Python, FastAPI, LangGraph, OpenAI-compatible API             |
| Database & Storage | Supabase (PostgreSQL + Object Storage)                        |
| Observability      | Langfuse (agent tracing)                                      |
| Infrastructure     | Docker Compose, Nginx (reverse proxy), AWS EC2, acme.sh (SSL) |

## Deploy

**Live URL:** `https://a20-app-155.duckdns.org/`

Hạ tầng production gồm ba service containerize chạy bằng Docker Compose trên AWS EC2 (Linux). Nginx đóng vai trò reverse proxy, xử lý HTTPS và forward traffic vào các container. SSL certificate được cấp miễn phí bằng acme.sh với DNS-01 challenge qua DuckDNS.

```
Internet → Nginx (443/HTTPS)  → Frontend  :5173
                              → Backend   :3000
                              → Agents    :8000
```

Database và Storage dùng Supabase managed — không tự host.
