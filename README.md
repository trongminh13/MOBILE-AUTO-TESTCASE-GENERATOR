# 📱 Expense Tracker – Mobile Test Generation System

## 📖 Giới thiệu

Dự án này xây dựng một hệ thống **multi-agent** nhằm tự động sinh test case cho ứng dụng mobile.
Hệ thống sử dụng 3 agent chính để chuyển đổi từ tài liệu sản phẩm → test automation script.

---

## 🎯 Mục tiêu hệ thống

* Tự động hóa quá trình viết test case
* Chuẩn hóa từ **product spec → test scenario → automation**
* Giảm effort manual QA
* Tăng độ coverage và consistency

---

## 📂 Nguồn dữ liệu đầu vào

Hệ thống sử dụng 3 loại tài liệu chính:

1. **PRD (Product Requirement Document)**

   * Mô tả feature, logic xử lý, input/output 

2. **User Flow**

   * Mô tả hành vi người dùng theo từng bước 

3. **UI Description**

   * Mô tả chi tiết UI và component trên từng màn hình 

---

## 🧠 Kiến trúc hệ thống Multi-Agent

Hệ thống gồm 3 agent xử lý tuần tự:

```
PRD + User Flow + UI Design
           ↓
        Agent 1
           ↓
        Agent 2
           ↓
        Agent 3
           ↓
    Automation YAML
```

---

## 🤖 Agent 1 – Scenario Spec

### 🎯 Vai trò

Chuẩn hóa và trích xuất **user flow có cấu trúc** từ tài liệu sản phẩm.

### 📥 Input

* PRD
* User Flow 

### 📤 Output

* User flow đã được normalize (structured scenario)
* Chỉ mô tả **behavior của user**

### 📌 Đặc điểm

* Không chứa:

  * Test case
  * Expected result
  * UI action (tap, input…) 

---

## ⚙️ Agent 2 – Test Scenario

### 🎯 Vai trò

Sinh **test scenario ở mức logic (QA level)** từ output của Agent 1.

### 📥 Input

* Output của Agent 1 

### 📤 Output

* Danh sách test case gồm:

  * Steps (logic)
  * Expected result

### 📌 Đặc điểm

* Viết như manual test
* Có:

  * Happy path
  * Negative case
* Không chứa:

  * UI action
  * Selector 

---

## 🤖 Agent 3 – AutoMobile YAML

### 🎯 Vai trò

Chuyển đổi test scenario thành **automation script có thể chạy được**.

### 📥 Input

* Output của Agent 2
* UI Description 

### 📤 Output

* File YAML test case theo chuẩn AutoMobile

### 📌 Đặc điểm

* Mỗi step là **UI action cụ thể**
* Mapping từ logic step → UI action 

---

## 🔄 Pipeline xử lý

| Bước | Agent   | Input               | Output               |
| ---- | ------- | ------------------- | -------------------- |
| 1    | Agent 1 | PRD + User Flow     | Structured User Flow |
| 2    | Agent 2 | Agent 1 Output      | Test Scenarios       |
| 3    | Agent 3 | Agent 2 Output + UI | Automation YAML      |

---

## 🧪 Ví dụ luồng xử lý (Add Transaction)

### Từ User Flow

* User mở app → tap "+" → nhập thông tin → save 

### → Agent 1

* Chuẩn hóa thành flow logic

### → Agent 2

* Sinh test:

  * Valid input → success
  * Amount = 0 → error

### → Agent 3

* Convert thành:

```yaml
- tap: "+"
- input: amount
- select: category
- tap: save
- assert: transaction displayed
```

---

## ⚡ Non-functional

* Performance: < 2s với 1000 records 
* Offline support
* Data consistency

---

## 🚀 Giá trị của hệ thống

* Tự động hóa end-to-end test generation
* Tách biệt rõ:

  * Business logic
  * QA logic
  * UI automation
* Dễ mở rộng sang các app mobile khác

---

## 📌 Kết luận

Hệ thống multi-agent này đóng vai trò như một **pipeline chuyển đổi thông minh**:

> Product Docs → QA Thinking → Automation Script

Giúp rút ngắn đáng kể thời gian từ **requirement → test execution** và nâng cao chất lượng kiểm thử.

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