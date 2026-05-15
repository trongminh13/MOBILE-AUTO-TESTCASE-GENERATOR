# Weekly Journal

Ghi lại hành trình xây dựng sản phẩm mỗi tuần — những gì đã làm, học được gì, AI giúp như thế nào.

> **Cập nhật mỗi cuối tuần** (trước khi tạo PR). Không cần dài, chỉ cần thật.

---

## Tuần 1 — 31/03/2026 → 06/04/2026

**Thành viên:** Đỗ Trọng Minh, Nguyễn Việt Trung, Chu Bá Tuấn Anh

### Đã làm

- Xác định bài toán: QA engineers đang lãng phí hàng tuần viết test case thủ công từ PRD
- Thiết kế kiến trúc pipeline 3 Agent: Agent 1 (Normalize) → Agent 2 (Scenario Design) → Agent 3 (YAML Gen)
- Setup project: React + TypeScript (FE), Node.js (BE), Python (Agents), Docker Compose
- Thiết kế database schema: projects, documents, folders, agent tasks, sessions
- Kết nối Supabase làm auth + storage
- Viết hệ thống upload tài liệu (PDF, DOCX, TXT, MD) với preview
- Xây dựng file tree UI (drag & drop, rename, delete)

### Khó nhất tuần này

- Thiết kế schema cho pipeline stateful: làm sao lưu được result của từng Agent và cho phép re-run 1 Agent mà không ảnh hưởng Agent còn lại
- Giải pháp: tạo bảng `workflow_tasks` theo `task_id`, mỗi lần run là 1 record riêng; FE chọn task_id làm "active session"

### AI tool đã dùng

| Tool        | Dùng để làm gì                                 | Kết quả                               |
| ----------- | ---------------------------------------------- | ------------------------------------- |
| Claude Code | Thiết kế database schema cho stateful pipeline | Schema draft xong trong 30 phút       |
| Gemini CLI  | Review kiến trúc 3-agent có scalability không  | Gợi ý thêm versioning cho task result |
| Cursor      | Scaffold TypeScript components cho file tree   | Tiết kiệm ~2h boilerplate             |

### Học được

- Stateful pipeline phức tạp hơn nhiều so với agent đơn — cần thiết kế data contract giữa các Agent từ tuần 1
- Supabase Row Level Security rất mạnh nhưng cần viết policy cẩn thận ngay từ đầu
- Docker Compose giúp onboarding thành viên mới trong < 5 phút

### Nếu làm lại, sẽ làm khác

- Viết API contract (OpenAPI spec) trước khi code backend — tránh thay đổi breaking changes sau
- Setup CI/CD pipeline từ tuần 1

### Kế hoạch tuần tới

- Implement Agent 1: đọc PRD + User Flow, normalize thành JSON flows
- Kết nối Agent 1 với BE qua REST API
- Hiển thị kết quả Agent 1 trên FE

---

## Tuần 2 — 07/04/2026 → 13/04/2026

**Thành viên:** Đỗ Trọng Minh, Nguyễn Việt Trung, Chu Bá Tuấn Anh

### Đã làm

- Implement Agent 1 (Flow Normalization): đọc PRD + User Flow, xuất JSON structured flows
- Xây dựng SSE (Server-Sent Events) streaming để hiển thị output Agent real-time trên UI
- Refactor database: tách riêng `documents`, `folders`, `projects` với cascade delete
- Implement session state: FE lưu lại document selection + task_id để restore khi reload
- Agent 2 prototype: nhận flows từ Agent 1, thiết kế test scenarios theo Happy/Negative/Edge/Validation

### Khó nhất tuần này

- Agent 2 bị lỗi token overflow khi tài liệu lớn (> 20 flows) — LLM cắt đuôi YAML → format sai
- **Root cause:** Gửi toàn bộ flows vào 1 LLM call — context window bị vượt
- **Fix (ADR-3 — JSON-First Segmented Pipeline):** Tách ra gọi LLM lần lượt từng flow (segmented loop), mỗi call xử lý 1 flow → output JSON từng phần → merge lại

### AI tool đã dùng

| Tool        | Dùng để làm gì                                       | Kết quả                                        |
| ----------- | ---------------------------------------------------- | ---------------------------------------------- |
| Claude Code | Debug token overflow, thiết kế segmented loop        | Giải quyết trong 1 buổi thay vì 2 ngày         |
| Gemini CLI  | So sánh SSE vs WebSocket cho streaming UI            | Chọn SSE: đơn giản hơn, phù hợp one-way stream |
| Cursor      | Autocomplete TypeScript types cho agent API contract | Giảm type errors đáng kể                       |

### Học được

- JSON-First output ổn định hơn Markdown khi parse tự động — không bao giờ ambiguous
- Segmented loop (mỗi LLM call = 1 đơn vị nhỏ) giải quyết 100% lỗi truncation
- SSE (Server-Sent Events) rất phù hợp cho AI streaming: FE chỉ cần `EventSource` API

### Nếu làm lại, sẽ làm khác

- Thiết kế JSON schema cho output của từng Agent trước khi prompt engineering
- Thêm unit test cho parser JSON ngay từ đầu

### Kế hoạch tuần tới

- Hoàn thiện Agent 2 và bắt đầu Agent 3 (YAML generation)
- Implement Human-in-the-loop (HITL): review gates giữa Agent 1→2→3
- Viết tests cho backend API

---

## Tuần 3 — 14/04/2026 → 20/04/2026

**Thành viên:** Đỗ Trọng Minh, Nguyễn Việt Trung, Chu Bá Tuấn Anh

### Đã làm

- Implement Agent 3 (YAML Generation): chuyển test scenarios → AutoMobile YAML hoàn chỉnh
- Thiết kế hệ thống Human-in-the-loop (HITL): sau mỗi Agent, user có thể review và cung cấp feedback trước khi chạy Agent tiếp theo
- Thêm "Partial Rerun": re-run Agent 1 tự động cascade invalidate kết quả Agent 2 và 3
- Cải thiện Agent 2 system prompt: thêm Business Rule cases, Validation cases
- Xây dựng History Panel: xem lại các lần chạy trước của Agent 1

### Khó nhất tuần này

- HITL feedback loop: làm sao gửi feedback của user vào prompt của lần chạy tiếp theo mà không làm rối logic Agent
- Giải pháp: thêm field `feedback_prompt` vào task result; khi re-run, append feedback vào system prompt dưới dạng "Người dùng muốn điều chỉnh: ..."

### AI tool đã dùng

| Tool        | Dùng để làm gì                                    | Kết quả                                          |
| ----------- | ------------------------------------------------- | ------------------------------------------------ |
| Claude Code | Thiết kế HITL flow, review YAML generation prompt | Cải thiện output quality rõ rệt                  |
| Gemini CLI  | Review partial rerun cascade logic                | Phát hiện 1 edge case khi delete task giữa chừng |
| Cursor      | Generate TypeScript interfaces cho pipeline store | Zustand store hoàn chỉnh trong 20 phút           |

### Học được

- HITL không chỉ là "user check lại" — nó là feature giúp AI loop cải thiện chất lượng theo feedback
- Cascade invalidation quan trọng: khi Agent 1 thay đổi, Agent 2 & 3 phải biết để re-generate
- Zustand làm state management cho pipeline phức tạp tốt hơn Redux vì boilerplate ít hơn nhiều

### Nếu làm lại, sẽ làm khác

- Cần mock LLM response trong tests từ sớm — tránh phụ thuộc vào API key khi test
- Viết YAML schema validator để kiểm tra output Agent 3 trước khi trả về FE

### Kế hoạch tuần tới

- Viết test suite đầy đủ cho BE, FE, Agents
- Setup Docker cho local development
- Implement Project Membership (phân quyền viewer/editor)

---

## Tuần 4 — 21/04/2026 → 27/04/2026

**Thành viên:** Đỗ Trọng Minh, Nguyễn Việt Trung, Chu Bá Tuấn Anh

### Đã làm

- **Chu Bá Tuấn Anh**: Viết toàn bộ Tests (FE, BE, Agents), config Docker Compose LLM host, Profile Page + Avatar, Project Membership.
- **Nguyễn Việt Trung**: Implement Partial Rerun, History Panel Session state, History UI refactor, HITL Agent 2 & 3.
- **Đỗ Trọng Minh**: Tối ưu Dockerfile (Multi-stage build) giúp build cực nhanh, thêm Nút Logout.
- Table refactoring trên Database để chuẩn hóa quan hệ User - Project

### Khó nhất tuần này

- Test isolation với Supabase: database state giữa tests bị leak → false positive
- Giải pháp: dùng transaction rollback sau mỗi test case; mock Supabase client cho unit tests

### AI tool đã dùng

| Tool        | Dùng để làm gì                                   | Kết quả                                     |
| ----------- | ------------------------------------------------ | ------------------------------------------- |
| Claude Code | Viết test cases cho complex agent pipeline logic | Coverage tốt, phát hiện 3 bug tiềm ẩn       |
| Gemini CLI  | Review Docker Compose config cho LLM trên host   | Fix networking issue giữa container và host |
| Cursor      | Scaffold test boilerplate cho 15+ test files     | Tiết kiệm ~3h viết tay                      |

### Học được

- Test isolation là điều kiện tiên quyết — test không isolate thì kết quả không đáng tin
- Docker network `host` mode cần config khác nhau trên Linux vs macOS (dùng `host.docker.internal` để gọi Local LLM)
- Tối ưu build Docker bằng cách tách riêng layer copy package.json giúp tận dụng cache cực tốt
- Project membership cần design từ đầu — thêm sau rất tốn công refactor

### Nếu làm lại, sẽ làm khác

- Setup test database riêng (PostgreSQL local) thay vì mock Supabase từ tuần 1
- Viết E2E test với Playwright từ khi có UI ổn định

### Kế hoạch tuần tới

- Polish UI: resizable panels, better UX cho pipeline steps
- Implement Quota/Credits system
- Admin panel để quản lý users và credits

---

## Tuần 5 — 28/04/2026 → 04/05/2026

**Thành viên:** Đỗ Trọng Minh, Nguyễn Việt Trung, Chu Bá Tuấn Anh

### Đã làm

- **Nguyễn Việt Trung**: Implement Credits/Quota system, Admin panel, Pipeline Versioning (`draft` → `committed`), Resizable panels UI.
- **Chu Bá Tuấn Anh**: Tạo script SQL migration (`001_initial.sql`), cải thiện Agent 3 system prompt, thay mới Supabase API keys.

### Khó nhất tuần này

- Merge conflict lớn khi merge `feat-observation` vào `main`: nhiều file bị overwrite
- Giải pháp: dùng `git merge --no-ff` + resolve từng file thủ công, sau đó verify lại từng API

### AI tool đã dùng

| Tool        | Dùng để làm gì                                          | Kết quả                              |
| ----------- | ------------------------------------------------------- | ------------------------------------ |
| Claude Code | Review pipeline versioning design, fix merge conflicts  | Giải quyết conflict trong 1h         |
| Gemini CLI  | Thiết kế credit system (deduct khi nào, refund khi nào) | Business logic rõ ràng, ít edge case |
| Cursor      | Implement admin panel UI                                | Panel hoàn chỉnh trong nửa ngày      |

### Học được

- Versioning (draft/committed) là pattern quan trọng cho bất kỳ AI pipeline nào — tránh overwrite vô tình
- SQL migration script nên là nguồn sự thật duy nhất của schema — tránh dùng GUI để sửa DB trực tiếp
- Merge conflict lớn = dấu hiệu branches tồn tại quá lâu → nên merge/rebase thường xuyên hơn

### Nếu làm lại, sẽ làm khác

- Feature branch không nên sống quá 1 tuần — merge về main thường xuyên
- Credit system cần unit test riêng để verify deduction logic

### Kế hoạch tuần tới

- Redesign Landing Page (v2) — professional SaaS look
- Hoàn thiện docs cho ban giám khảo
- Implement i18n (đa ngôn ngữ EN/VI)

---

## Tuần 6 — 05/05/2026 → 12/05/2026

**Thành viên:** Đỗ Trọng Minh, Nguyễn Việt Trung, Chu Bá Tuấn Anh

### Đã làm

- **Landing Page v2:** Thiết kế lại hoàn toàn theo chuẩn SaaS — pipeline visualization, terminal-style demo, glassmorphism dark mode
- **Internationalization (i18n):** Tích hợp `i18next` + `react-i18next`, thêm nút chuyển EN/VI trên Navbar và AppTopBar
- **Routing refactor:** Tách public marketing (`/`) và protected app (`/app`) — proper route guard
- **Markdown preview:** Cải thiện rendering với syntax highlight và GFM support
- **Unit tests Landing Page:** Kiểm tra routing, auth state, và UI rendering
- **Dockerization hoàn chỉnh:** `docker compose up --build` khởi động đủ FE + BE + Agents
- **Documentation:** Cập nhật JOURNAL, WORKLOG, thêm ARCHITECTURE.md

### Khó nhất tuần này

- `<Trans>` component của i18next gây blank page khi dùng `<1>` tags với `<br/>` — runtime crash
- **Root cause:** `<Trans>` render children như string template, không hỗ trợ tốt với JSX mixed content
- **Fix:** Tách key thành `titleMain` + `titleHighlight` + `subtitleEnd`, dùng `t()` thuần + render JSX trực tiếp

### AI tool đã dùng

| Tool        | Dùng để làm gì                                   | Kết quả                       |
| ----------- | ------------------------------------------------ | ----------------------------- |
| Gemini (AG) | Implement toàn bộ i18n system, debug Trans crash | Hoàn thành trong 1 buổi       |
| Claude Code | Review Landing Page design, tư vấn SaaS layout   | Nhiều gợi ý UX có giá trị     |
| Cursor      | Autocomplete translation keys trong JSON files   | Nhanh hơn 50% so với viết tay |

### Học được

- `<Trans>` component phù hợp cho rich text đơn giản, nhưng với JSX phức tạp (br + span) thì tách key đơn giản hơn nhiều
- Landing Page là "mặt tiền" quan trọng không kém backend — đầu tư vào design có giá trị thực tế
- i18n nên được plan từ tuần 1 nếu sản phẩm cần đa ngôn ngữ — thêm sau vẫn được nhưng tốn thời gian

### Nếu làm lại, sẽ làm khác

- Định nghĩa translation key schema trước khi implement `t()` — tránh inconsistent key naming
- Viết Storybook cho các component UI để dễ review từng component riêng lẻ

### Kế hoạch (Post-submission)

- Deploy production: Vercel (FE) + Render (BE) + Modal/Fly.io (Agents)
- Kết nối AuthPage với backend API thực tế
- Thêm Export PDF cho YAML output
