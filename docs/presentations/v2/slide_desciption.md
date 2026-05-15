# Slide 01 — Purpose

## slide_description

Slide mở đầu dùng để định vị sản phẩm trong 30 giây đầu tiên. Nội dung tập trung vào việc giúp người nghe hiểu rõ:

* sản phẩm là gì
* giải quyết bài toán nào
* dành cho ai
* tạo ra kết quả gì

Phần headline nên định vị sản phẩm theo hướng:

* AI-native QA Automation Platform
* AI Multi-Agent System for Mobile Testing

Trung tâm slide là one-liner mô tả:

* giảm effort QA automation
* tự động đọc tài liệu
* sinh testcase và scripts test

Nên có một visual pipeline đơn giản:
Document → Flow → Test Scenario → Scripts

Thiết kế:

* tối giản
* ít text
* typography lớn
* tập trung vào outcome thay vì technology stack

---

# Slide 02 — Problem

## slide_description

Slide mô tả pain thực tế của QA/QC teams hiện nay.

Nội dung chính:

* quy trình QA hiện tại còn thủ công
* tốn nhiều thời gian đọc tài liệu
* phụ thuộc vào kinh nghiệm cá nhân
* viết automation script lặp lại
* maintain regression suite khó scale

Nên có sơ đồ workflow dạng:
Document
→ đọc tài liệu
→ phân tích flow
→ nghĩ testcase
→ viết script
→ chạy test

Visual nên làm nổi bật:

* số bước thủ công
* bottleneck
* thời gian/effort lớn

Có thể thêm:

* thời gian trung bình để convert tài liệu thành automation scripts
* pain points ở từng bước

Tone slide:

* tạo cảm giác “đúng là vấn đề thật”
* business pain trước, AI sau

---

# Slide 03 — Customer

## slide_description

Slide xác định rõ:

* ai là user
* ai chịu pain
* ai có khả năng trả tiền

Nội dung chia thành 2 nhóm:

### Users trực tiếp

* QA Engineers
* Automation Testers
* QC Teams

### Organizations mục tiêu

* Mobile App Companies
* Enterprise Software Teams
* Outsourcing QA Teams

Nên có customer pain matrix:

| Role        | Pain                  |
| ----------- | --------------------- |
| QA Engineer | Viết script thủ công  |
| QA Lead     | Khó chuẩn hóa testing |
| Company     | QA cost cao           |

Visual:

* persona cards
* organization hierarchy
* QA workflow team illustration

Mục tiêu slide:
làm rõ đây là bài toán enterprise workflow chứ không phải consumer AI tool.

---

# Slide 04 — Solution

## slide_description

Slide giải thích cách hệ thống hoạt động ở mức business workflow.

Không đi sâu vào:

* model details
* prompt engineering
* framework implementation

Tập trung vào:

* AI thay đổi workflow QA như thế nào

Core visual:
Document
→ Agent 1: Flow Extraction
→ Agent 2: Scenario Generation
→ Agent 3: Scripts Generation

Nên nhấn mạnh:

* multi-agent orchestration
* structured artifacts
* executable output
* workflow automation

Có thể dùng:

* layered pipeline diagram
* transformation flow
* artifact lifecycle

Mục tiêu:
người nghe hiểu hệ thống không chỉ “chat với AI” mà là automation pipeline hoàn chỉnh.

---

# Slide 05 — Product / Demo

## slide_description

Slide quan trọng nhất của deck.

Nội dung mô tả một end-to-end use case thực tế.

Flow demo:

1. Upload tài liệu sản phẩm
2. AI extract UX flows
3. AI generate test scenarios
4. AI generate executable Scripts
5. Output được dùng cho Mobile Auto Platform

Visual nên là:

* screenshot thực tế
* before/after
* generated Scripts output
* flow artifacts

Không nên:

* liệt kê tất cả features
* mở quá nhiều màn hình
* giải thích toàn bộ UI

Mục tiêu:
tạo “aha moment”:
Document → executable automation output.

Có thể highlight:

* thời gian generation
* số scenario được tạo
* Scripts executable output

Sau slide này, presentor sẽ chủ động mở Product để chạy demo thật

---

# Slide 06 — Market

## slide_description

Slide chứng minh bài toán có thị trường đủ lớn.

Nội dung nên xoay quanh:

* software quality là nhu cầu bắt buộc
* mobile app ecosystem tăng mạnh
* automation testing ngày càng phổ biến
* AI-native software engineering đang phát triển

Nên có:

* market trends
* AI in software engineering trend
* testing automation growth
* faster release cycle pressure

Visual:

* market growth chart
* software lifecycle illustration
* AI transformation in engineering

Không cần số liệu quá chi tiết nếu chưa validate kỹ.

Mục tiêu:
chứng minh đây không phải niche nhỏ.

---

# Slide 07 — Business Model

## slide_description

Slide mô tả cách sản phẩm tạo doanh thu.

Các hướng business model:

* SaaS subscription
* usage-based pricing
* enterprise license
* private deployment

Có thể mô tả pricing dimensions:

* số documents
* số generation runs
* số agent executions
* số users/projects

Nếu hướng enterprise:

* on-premise deployment
* internal workflow integration
* security/compliance

Visual:

* pricing blocks
* enterprise deployment model
* SaaS flow

Mục tiêu:
cho thấy sản phẩm có khả năng commercialize rõ ràng.

---

# Slide 08 — Traction

## slide_description

Slide chứng minh hệ thống đã hoạt động thực tế.

Nội dung nên gồm:

* working end-to-end pipeline
* executable scripts generation
* multi-agent orchestration
* tracing & observability
* HITL support
* partial rerun capability

Metrics phù hợp:

* generation latency
* số flows generated
* số scenarios generated
* manual effort reduction
* Scripts execution success rate

Visual:

* dashboard screenshots
* pipeline execution results
* generated artifacts
* Langfuse tracing

Không nên:

* overclaim production scale
* đưa fake traction

Tone:
honest validation stage.

---

# Slide 09 — Competition / Moat

## slide_description

Slide giải thích:

* khác gì AI chatbot thông thường
* lợi thế dài hạn là gì

Core differentiation:

* workflow-aware
* QA-specific pipeline
* structured testing artifacts
* executable output

Potential moat:

* QA domain data
* execution feedback loop
* enterprise integrations
* testing evaluation pipeline
* historical artifacts & traces

Visual:

* comparison table
* layered moat diagram
* ecosystem integration map

Không nên pitch:
“Chúng tôi dùng GPT nên mạnh.”

Phải pitch:
“Chúng tôi hiểu QA workflow và build orchestration system cho domain này.”

---

# Slide 10 — Team

## slide_description

Slide giới thiệu năng lực team theo hướng:

* domain understanding
* execution capability
* technical depth

Nội dung:

* hiểu mobile automation
* hiểu QA workflow
* hiểu AI orchestration
* tự build end-to-end system

Có thể chia:

* AI/LLM capability
* QA/testing capability
* fullstack engineering capability

Visual:

* team cards
* architecture ownership
* capability matrix

Mục tiêu:
làm người nghe tin team có thể build và iterate sản phẩm.

---

# Slide 11 — Roadmap

## slide_description

Slide mô tả hướng phát triển sản phẩm theo từng giai đoạn.

### Near-term

* improve generation quality
* thêm QA datasets
* evaluation pipeline
* multi-framework support

### Mid-term

* CI/CD integration
* regression automation
* execution feedback learning

### Long-term

* AI-native QA platform
* self-improving testing system
* autonomous QA agents

Visual:

* timeline roadmap
* capability maturity ladder
* platform evolution diagram

Mục tiêu:
cho thấy sản phẩm có long-term vision.

---

# Slide 12 — Ask / Closing

## slide_description

Slide kết thúc tập trung vào:

* ask cụ thể
* strategic direction
* closing message

Ask phù hợp:

* pilot opportunities
* domain-specific QA data
* enterprise testing workflows
* validation partners

Không nên ask quá rộng hoặc generic.

Closing message nên reinforce:

* tương lai QA automation
* AI-assisted testing workflows
* shift từ manual scripting sang AI orchestration

Visual:

* future workflow illustration
* AI-driven QA ecosystem
* concise closing statement

Mục tiêu:
kết thúc bằng niềm tin về xu hướng và cơ hội dài hạn.
