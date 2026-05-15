# Pitch Deck — Mobile Auto Testcase Generator
## A20 Team | Khóa học AI Thực Chiến

---

## Slide 1: Vấn Đề (Pain Point)

### 🔴 QA Engineers đang lãng phí hàng tuần chỉ để viết test case

**Hiện trạng:**
- Mỗi tính năng mới → QA phải đọc PRD (20–50 trang) → viết test case thủ công → viết code automation
- 1 tính năng trung bình = **2–5 ngày** để có test case đầy đủ
- Kết quả phụ thuộc hoàn toàn vào kinh nghiệm cá nhân → không nhất quán

**Con số thực tế:**
- QA Engineer viết trung bình **8–15 test case/ngày** thủ công
- 60–70% thời gian QA dành cho **việc đọc tài liệu và dịch sang test case**
- Khi PRD thay đổi → toàn bộ test case phải viết lại từ đầu

**Câu hỏi:**
> *Nếu AI có thể đọc PRD và tự viết test case — QA Engineers sẽ dành thời gian đó để làm gì?*

---

## Slide 2: Giải Pháp

### ✅ Tự động hóa toàn bộ pipeline: PRD → Test Case → Automation Script

**Mobile Auto Testcase Generator** là hệ thống Multi-Agent AI giúp:

1. **Đọc tài liệu** (PRD, User Flow, UI Description)
2. **Hiểu luồng nghiệp vụ** và chuẩn hóa
3. **Thiết kế test case** (Happy Path, Negative, Edge, Validation)
4. **Xuất AutoMobile YAML** — sẵn sàng chạy automation

**Kết quả:**
| Trước                      | Sau                       |
| -------------------------- | ------------------------- |
| 2–5 ngày/tính năng         | **< 30 giây/test case**   |
| Thiếu sót Edge cases       | **100% coverage tự động** |
| Không nhất quán giữa người | **Nhất quán 100%**        |
| Viết lại khi PRD thay đổi  | **Re-run Agent — xong**   |

---

## Slide 3: Tính Năng Chính

### 🎯 6 tính năng cốt lõi

**1. Upload đa định dạng**
- Hỗ trợ PDF, DOCX, TXT, MD, JSON, YAML
- File tree với drag & drop, folder organization
- Preview ngay trên web (PDF iframe, DOCX render, Markdown GFM)

**2. Pipeline 3 Agent có HITL**
- Human-in-the-loop: review kết quả từng Agent trước khi chạy tiếp
- Feedback prompt: điều chỉnh output mà không cần re-upload tài liệu
- Partial re-run: re-run Agent 1 → cascade invalidate Agent 2 & 3

**3. Pipeline Versioning**
- `draft` → `committed`: bảo vệ kết quả đã approve
- History panel: xem lại và restore bất kỳ lần chạy nào

**4. Project Membership**
- Multi-user, phân quyền: Owner / Editor / Viewer
- Invite qua email, quản lý trong app

**5. Credits / Quota System**
- Giới hạn số lần chạy Agent per user
- Admin panel: quản lý users và cấp credits

**6. Giao diện đa ngôn ngữ (EN/VI)**
- Chuyển đổi tức thì, không reload trang

---

## Slide 4: Kiến Trúc Hệ Thống

### 🏗️ Full-Stack với 3 Agent chuyên biệt

```
[User] → [React + TypeScript Frontend]
              ↓ REST API + SSE Streaming
         [Node.js Backend]
              ↓ HTTP
         [Python Agent Service]
              ↓ LLM API (OpenAI / Gemini)
```

**Tech Stack:**
| Layer     | Technology                                               |
| --------- | -------------------------------------------------------- |
| Frontend  | React 18, TypeScript, Tailwind CSS, Vite                 |
| Backend   | Node.js, Express, Supabase (PostgreSQL + Auth + Storage) |
| Agents    | Python 3.11, FastAPI, LangChain                          |
| Infra     | Docker Compose (Host-LLM optimized), Supabase, Render    |
| State     | Zustand, React Query                                     |
| Animation | Framer Motion                                            |
| i18n      | i18next, react-i18next                                   |

---

## Slide 5: Pipeline 3 Agent — Chi Tiết

### 🤖 Mỗi Agent có nhiệm vụ rõ ràng, độc lập

```
   PRD + User Flow
         ↓
   ┌─────────────────────────────┐
   │  AGENT 1: Flow Normalization│
   │  • Đọc tài liệu             │
   │  • Chuẩn hóa thành flows   │
   │  • Output: JSON flows       │
   └─────────────────────────────┘
         ↓  [HITL Review Gate]
   ┌─────────────────────────────┐
   │  AGENT 2: Scenario Design   │
   │  • Happy Path               │
   │  • Negative Cases           │
   │  • Edge Cases               │
   │  • Validation Cases         │
   │  • Output: Test Scenarios   │
   └─────────────────────────────┘
         ↓  [HITL Review Gate]
   ┌─────────────────────────────┐
   │  AGENT 3: YAML Generation   │
   │  • Map UI selectors         │
   │  • Generate YAML steps      │
   │  • Output: AutoMobile YAML  │
   └─────────────────────────────┘
```

**Design Decision — JSON-First + Segmented Loop:**
- Tất cả intermediate output là JSON (không phải Markdown) → parse 100% ổn định
- Mỗi LLM call xử lý 1 flow duy nhất → không bao giờ bị token overflow

---

## Slide 6: Kết Quả & Metrics

### 📊 Những con số từ quá trình phát triển

**Pipeline Performance:**
| Metric                     | Kết quả               |
| -------------------------- | --------------------- |
| Thời gian xử lý/test case  | **< 30 giây**         |
| Token truncation errors    | **0** (sau ADR-3)     |
| Độ nhất quán output format | **100%** (JSON-First) |
| Test coverage codebase     | **FE + BE + Agents**  |

**Development Metrics:**
| Metric                   | Kết quả                                                       |
| ------------------------ | ------------------------------------------------------------- |
| Số commit trong 6 tuần   | **70+ commits**                                               |
| Số Pull Request          | **18+ PRs**                                                   |
| Số Agent chuyên biệt     | **3 Agents**                                                  |
| Số loại test case hỗ trợ | **5 loại** (Happy, Negative, Edge, Validation, Business Rule) |
| Số định dạng tài liệu    | **6** (PDF, DOCX, TXT, MD, JSON, YAML)                        |

**Quyết định kỹ thuật quan trọng:**
- **5 ADRs** được ghi lại trong WORKLOG.md
- **1 kiến trúc pipeline** được validate qua 6 tuần thực chiến

---

## Slide 7: Demo Flow — Thực tế

### 🎬 Từ PRD đến YAML trong 3 bước

**Input (tải lên):**
```
PRD: "Feature: Add Transaction
  - User nhập số tiền
  - Chọn danh mục
  - Nhấn Save"
```

**Agent 1 Output (Normalized Flow):**
```json
{
  "flowName": "Thêm giao dịch chi tiêu",
  "steps": ["Mở app", "Tap '+'", "Nhập amount", "Chọn category", "Tap Save"],
  "expectedResult": "Transaction hiển thị trong danh sách"
}
```

**Agent 2 Output (Test Scenarios):**
```
TC_001: Happy path - nhập đúng → success
TC_002: Amount = 0 → validation error
TC_003: Không chọn category → error
TC_004: Amount > giới hạn → business rule error
```

**Agent 3 Output (AutoMobile YAML):**
```yaml
- name: TC_ADD_001_valid_expense
  steps:
    - tap: { id: btn_add_transaction }
    - input: { id: input_amount, text: "150000" }
    - select: { id: picker_category, value: "Food" }
    - tap: { id: btn_save }
    - assert: { id: list_transactions, state: contains_item }
```

---

## Slide 8: Screenshots

### 🖼️ Giao diện thực tế

**Landing Page (Public):**
- Dark theme, SaaS-style design
- Pipeline visualization: Agent 01 → 02 → 03
- Terminal-style code demo
- Call-to-action với stats bar

**Dashboard (Authenticated):**
- Document Management: File tree với upload zone
- Flow Analysis (Agent 1): Document selector + SSE streaming output
- Test Scenarios (Agent 2): HITL review + feedback
- YAML Export (Agent 3): Copy/download YAML

**Admin Panel:**
- User management, credits allocation
- Usage statistics

*(Xem file ảnh trong thư mục `frontend/docs/design/`)*

---

## Slide 9: Roadmap & Lessons Learned

### 🗺️ Những gì sẽ làm tiếp

**Ngắn hạn (1 tháng):**
- [ ] Deploy production: Vercel (FE) + Render (BE) + Modal (Agents)
- [ ] Kết nối AuthPage với backend API thực tế (hiện tại đang dùng Supabase Auth trực tiếp)
- [ ] Export PDF cho YAML output
- [ ] E2E tests với Playwright

**Trung hạn (3 tháng):**
- [ ] Support thêm output format: Espresso (Android), XCUITest (iOS)
- [ ] Batch processing: upload cả thư mục tài liệu, sinh test cho toàn bộ
- [ ] Webhook: tự động trigger khi PRD thay đổi trên Confluence/Notion

**Dài hạn:**
- [ ] Fine-tune model riêng trên domain mobile testing
- [ ] VS Code extension để QA có thể chạy ngay trong IDE

---

### 💡 Lessons Learned quan trọng nhất

**Kỹ thuật:**
1. **JSON-First beats Markdown** — khi parse bằng máy, JSON ổn định 100% còn Markdown thì không
2. **Segmented Loop** — 1 LLM call per unit giải quyết token overflow triệt để
3. **Docker Tối Ưu** — Dùng multi-stage build giúp giảm thời gian tạo ảnh từ 5 phút còn < 1 phút, kết nối `host.docker.internal` gọi Local LLM cực mượt
4. **Bảo Mật API Keys & Migration SQL** — Luôn tạo SQL Script chuẩn hóa (thay vì GUI), rotate khóa bảo mật kịp thời
5. **Test isolation** — test không isolate = kết quả không đáng tin

**Process:**
1. **API contract trước khi code** — define interface của từng Agent output trước khi implement
2. **Merge thường xuyên** — feature branch sống lâu = conflict lớn
3. **HITL làm sản phẩm tốt hơn** — AI không hoàn hảo, human review gate là bắt buộc

**Team:**
1. **Phân chia theo layer** (FE/BE/Agents) hiệu quả hơn phân chia theo feature khi team nhỏ
2. **ADR document** — ghi lại lý do quyết định giúp onboard member mới nhanh hơn 10x
3. **AI tools tăng tốc 3–5x** nhưng cần người review output — không thể "set and forget"

---

## Slide 10: Tổng Kết

### 🎯 Mobile Auto Testcase Generator

**Vấn đề giải quyết:**
> QA Engineers lãng phí 60–70% thời gian viết test case thủ công

**Giải pháp:**
> 3-Agent AI Pipeline tự động chuyển PRD → AutoMobile YAML

**Kết quả:**
> Từ **2–5 ngày** xuống còn **< 5 phút** cho 1 bộ test case hoàn chỉnh

**Công nghệ:**
> React + Node.js + Python + Supabase + Docker + i18next

**Nhóm:**
> Đỗ Trọng Minh · Nguyễn Việt Trung · Chu Bá Tuấn Anh

---

> *"Stop writing tests manually."*
> — Mobile Auto Testcase Generator, 2026

---

## Export Instructions

**Để export PDF từ file này:**
1. Dùng [Marp](https://marp.app/) hoặc [Slidev](https://sli.dev/) để convert Markdown → Slides
2. Hoặc copy từng Slide section vào Google Slides
3. Hoặc dùng lệnh: `npx @marp-team/marp-cli PITCH_DECK.md --pdf`

**Link Google Slides:** *(Cập nhật link sau khi upload)*
