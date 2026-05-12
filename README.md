# Mobile Test Generation System

## 📖 Giới thiệu

Dự án này xây dựng một hệ thống **multi-agent** nhằm tự động sinh test case cho ứng dụng mobile.
Hệ thống sử dụng 3 agent chính để chuyển đổi từ tài liệu sản phẩm → test automation script.

---

## 🎯 Mục tiêu hệ thống

- Tự động hóa quá trình viết test case
- Chuẩn hóa từ **product spec → test scenario → automation**
- Giảm effort manual QA
- Tăng độ coverage và consistency

---

## 📂 Nguồn dữ liệu đầu vào

Hệ thống sử dụng 3 loại tài liệu chính:

1. **PRD (Product Requirement Document)**
   - Mô tả feature, logic xử lý, input/output

2. **User Flow**
   - Mô tả hành vi người dùng theo từng bước

3. **UI Description**
   - Mô tả chi tiết UI và component trên từng màn hình

---

## 🧠 Kiến trúc hệ thống Multi-Agent

Hệ thống gồm 3 agent xử lý tuần tự:

```
    PRD + USER_FLOW
           ↓
        Agent 1  (Flow Normalization)
           ↓
        Agent 2  (Test Scenario Design)
           ↓
        Agent 3  (AutoMobile YAML Generation)
  ↑ UI_Description + YAML spec          ↑
           ↓
    Automation YAML
```

---

## 🧠 Agent 1 – Flow Normalization

### 🎯 Vai trò

**Chuẩn hóa (normalize) các flow từ tài liệu nguồn** — mapping 1-1 từ flow gốc sang flow chuẩn hóa để làm input cho Agent 2.

Agent 1 không làm test design.

### 📥 Input

- PRD
- USER_FLOW

### 📤 Output

- Tập flow đã được chuẩn hóa — rõ ràng, nhất quán, machine-readable
- Mô tả theo **user behavior / system behavior**

### 📌 Đặc điểm

- Được phép:
  - Đổi format, chuẩn hóa cấu trúc
  - Nhóm lại thông tin liên quan đến cùng một flow

- Không được:
  - Sinh test case
  - Thêm happy path / negative case / edge case
  - Thêm expected result
  - Thêm validation ngoài tài liệu
  - Thêm UI action chi tiết (touch, input, swipe…)

---

## ⚙️ Agent 2 – Test Scenario Design

### 🎯 Vai trò

**Sáng tạo / thiết kế các test case ở mức logic QA** từ mỗi flow nhận được từ Agent 1.

Đây là agent chịu trách nhiệm **thinking nhiều nhất** trong pipeline.

### 📥 Input

- Output của Agent 1

### 📤 Output

- Danh sách test case (manual test scenario) gồm:
  - Testcase ID / name
  - Mục tiêu kiểm thử
  - Steps (mức logic)
  - Expected result

### 📌 Đặc điểm

- Viết dưới dạng manual test scenario
- Được phép suy luận và thiết kế:
  - Happy path
  - Negative case
  - Edge case
  - Validation case
  - Business rule case

- Không chứa:
  - UI action cụ thể (touch, input, swipe…)
  - Selector kỹ thuật (text_contains, resource_id, xpath…)

---

## 🤖 Agent 3 – AutoMobile YAML Generation

### 🎯 Vai trò

**Chuyển (translate) từng test case của Agent 2 thành YAML testcase hoàn chỉnh**, có thể chạy trực tiếp trên AutoMobile tool.

Agent 3 không thiết kế thêm logic test mới.

### 📥 Input

- Output của Agent 2
- UI_Description
- AutoMobile YAML spec / writing rules

### 📤 Output

- File YAML test case theo đúng spec AutoMobile

### 📌 Đặc điểm

- Mỗi step là **UI action cụ thể**
- Được phép sử dụng: action, selector, assertion, setup, metadata — theo đúng rule AutoMobile
- Phải bám vào: logic test từ Agent 2, UI thực tế từ UI_Description, rule YAML từ tài liệu hướng dẫn
- Không tự ý tạo thêm test logic ngoài scope test case đầu vào

---

## 🔄 Pipeline xử lý

| Bước | Agent   | Vai trò chính                   | Input                                             | Output          |
| ---- | ------- | ------------------------------- | ------------------------------------------------- | --------------- |
| 1    | Agent 1 | Chuẩn hóa flow từ tài liệu      | PRD + USER_FLOW                                   | Flow normalized |
| 2    | Agent 2 | Thiết kế test case từ từng flow | Agent 1 output                                    | Test scenarios  |
| 3    | Agent 3 | Chuyển test case thành YAML     | Agent 2 output + UI_Description + AutoMobile spec | AutoMobile YAML |

---

## 🧪 Ví dụ luồng xử lý (Add Transaction)

### Từ User Flow

- User mở app → tap "+" → nhập thông tin → save

### → Agent 1

- Chuẩn hóa thành flow logic

### → Agent 2

- Sinh test:
  - Valid input → success
  - Amount = 0 → error

### → Agent 3

- Convert thành:

```yaml
- tap: "+"
- input: amount
- select: category
- tap: save
- assert: transaction displayed
```

---

## ⚡ Non-functional

- Performance: < 2s với 1000 records
- Offline support
- Data consistency

---

## 🚀 Giá trị của hệ thống

- Tự động hóa end-to-end test generation
- Tách biệt rõ:
  - Business logic
  - QA logic
  - UI automation

- Dễ mở rộng sang các app mobile khác

---

## 📌 Kết luận

Hệ thống multi-agent này đóng vai trò như một **pipeline chuyển đổi thông minh**:

> Product Docs → QA Thinking → Automation Script

Giúp rút ngắn đáng kể thời gian từ **requirement → test execution** và nâng cao chất lượng kiểm thử.

---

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

Update **[JOURNAL.md](./JOURNAL.md)** at the end of every week to document your product-building journey:

- Features shipped
- AI tools used and how they helped
- Hardest problem of the week and how you solved it
- What you'd do differently
- Plan for next week

> JOURNAL.md **must be updated** before each PR. It is your learning record for the course.

## Worklog

Update **[WORKLOG.md](./WORKLOG.md)** whenever your team makes a technical decision or changes direction:

- **Technical decisions** — why did you choose this approach over alternatives?
- **Task assignments** — who does what, by when
- **Brainstorming** — options considered, pros/cons, conclusion
- **Important bugs** — root cause and fix

See each file for the format and examples.

## AI Logging

Prompts and tool calls are **automatically logged** when you use any supported AI tool (Claude Code, Cursor, Codex, Gemini, Copilot). No manual steps needed after running `setup_hooks.sh`.

See [AGENTS.md](./AGENTS.md) for details.
