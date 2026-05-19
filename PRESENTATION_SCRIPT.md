# Bài thuyết trình — Mobile Auto Testcase Generator
*Trình bày từ góc nhìn Senior QA Engineer*

---

## PHẦN 1 — MỞ ĐẦU: Đặt vấn đề

Xin chào Ban Giám Khảo và toàn thể mọi người.

Tôi là một QA Engineer. Công việc hàng ngày của tôi là đọc tài liệu, hiểu nghiệp vụ và viết test case. Và tôi có thể nói thẳng: **đây là một trong những công việc tốn thời gian và nhàm chán nhất trong vòng đời phát triển phần mềm.**

Hãy tưởng tượng một PM vừa gửi lên một PRD 40 trang cho tính năng thanh toán mới. Buổi sáng hôm đó, tôi bắt đầu đọc. Buổi chiều, tôi xác định được các luồng người dùng. Ngày hôm sau, tôi bắt đầu viết test case — Happy path, Negative case, Edge case. Ngày thứ ba, tôi mới bắt đầu viết automation script. Sau **3 ngày làm việc toàn thời gian**, tôi có một bộ test case cho một tính năng.

Ba ngày. Cho một tính năng. Và khi PM update PRD lần hai — tôi làm lại từ đầu.

**Đây là vấn đề mà hệ thống của chúng tôi giải quyết.**

---

## PHẦN 2 — GIẢI PHÁP: Multi-Agent AI Pipeline

Chúng tôi xây dựng **Mobile Auto Testcase Generator** — một hệ thống pipeline 3 AI Agent chuyên biệt, tự động hóa toàn bộ quy trình từ tài liệu đến automation code.

Thay vì 3 ngày, hệ thống làm điều đó trong **dưới 5 phút.**

### Kiến trúc 3 Agent — Tại sao không phải 1?

Khi thiết kế hệ thống, câu hỏi đầu tiên chúng tôi đặt ra là: **Tại sao không dùng một AI duy nhất làm tất cả?**

Câu trả lời đến từ thực tiễn QA: một người giỏi không làm tất cả cùng một lúc. Người đọc tài liệu và người thiết kế test case và người viết automation script là các kỹ năng khác nhau. Khi AI cố gắng làm cả ba cùng một lúc, nó hallucinate — bỏ sót edge case, sinh ra YAML sai cấu trúc, hoặc nhầm lẫn giữa các luồng nghiệp vụ.

Chúng tôi áp dụng nguyên tắc **Single Responsibility** — mỗi Agent có đúng một nhiệm vụ:

**Agent 1 — Flow Normalization:**
Đọc tài liệu PRD, User Flow, UI Description. Trích xuất và chuẩn hóa thành danh sách các User Flows dưới dạng JSON machine-readable. Agent này không biết test case là gì — nó chỉ hiểu tài liệu và chuẩn hóa luồng.

**Agent 2 — Test Scenario Design:**
Đóng vai một Senior QA. Với mỗi flow nhận được, nó thiết kế đầy đủ các kịch bản: Happy path (luồng đúng), Negative case (dữ liệu sai, lỗi user), Edge case (biên giới, giá trị cực đoan), Validation case (kiểm tra input rules) và Business Rule case (quy tắc nghiệp vụ đặc thù). Output là JSON test scenarios với đầy đủ preconditions, steps, test data và expected outcome.

**Agent 3 — YAML Generation:**
Là người dịch thuần túy. Nhận test scenarios từ Agent 2, ánh xạ từng bước vào các automation action cụ thể — tap, input, swipe, assert — kèm element ID của UI. Output là file AutoMobile YAML có thể chạy trực tiếp trên máy ảo hoặc thiết bị thật.

---

## PHẦN 3 — CÁC QUYẾT ĐỊNH KỸ THUẬT QUAN TRỌNG

Là người làm QA, tôi biết rằng kế hoạch lý thuyết và thực thi thực tế luôn có khoảng cách. Đây là ba vấn đề lớn nhất chúng tôi gặp phải trong quá trình xây dựng và cách chúng tôi giải quyết:

### Vấn đề 1: Token Overflow
Khi thử nghiệm ban đầu, chúng tôi gửi toàn bộ 20+ flows vào một lần gọi LLM. Kết quả: model cắt đuôi output, JSON không hợp lệ, frontend parse lỗi. Tỷ lệ thất bại trên tài liệu lớn lên đến 60%.

**Giải pháp — Segmented Loop:** Thay vì một call cho tất cả, chúng tôi gọi LLM lần lượt từng flow, merge kết quả sau. Kể từ đó, tỷ lệ lỗi truncation là 0%. Đây là quyết định kỹ thuật được ghi lại trong ADR-3 của dự án.

### Vấn đề 2: Output Format không ổn định
Ban đầu Agent trả về Markdown. Parser của chúng tôi break liên tục vì Markdown không có schema cố định — model đôi khi thêm heading, đôi khi bỏ qua, đôi khi indent khác.

**Giải pháp — JSON-First:** Toàn bộ output trung gian giữa các Agent là JSON có schema tường minh. Dễ validate, dễ parse, 100% ổn định. Agent 3 mới sinh YAML vì đó là yêu cầu của AutoMobile Platform. (ADR-2)

### Vấn đề 3: Data Staleness
Khi QA chạy lại Agent 1 vì PRD thay đổi, làm sao đảm bảo Agent 2 và 3 không dùng kết quả cũ?

**Giải pháp — Content Hash & Pipeline Versioning:** Mỗi task lưu SHA-256 hash của output. Khi downstream Agent chuẩn bị chạy, hệ thống so sánh hash upstream hiện tại với hash đã dùng trước đó. Không khớp = Stale. Kết hợp với cơ chế Draft/Committed, QA luôn biết chính xác trạng thái của từng bước trong pipeline.

---

## PHẦN 4 — HUMAN-IN-THE-LOOP: Tại sao AI không đủ

Trong vai trò QA, tôi hiểu một điều: **AI giỏi về tốc độ và độ phủ, nhưng thiếu context nghiệp vụ cụ thể.**

Hệ thống của chúng tôi không cố gắng loại bỏ QA Engineer. Thay vào đó, nó tích hợp QA Engineer vào đúng điểm có giá trị nhất — đánh giá và điều chỉnh.

Sau mỗi Agent, QA có ba lựa chọn:
1. **Commit** — đồng ý với kết quả và tiến đến bước tiếp theo
2. **Gửi Feedback** — nhập mô tả bằng ngôn ngữ tự nhiên, AI tự sửa theo feedback
3. **Partial Rerun** — chọn chỉ những flows cần sửa, không phải chạy lại toàn bộ

Trong beta testing, QA Engineers cho biết họ mất trung bình **dưới 3 phút để review và commit** output của một Agent — thay vì nhiều giờ viết tay.

---

## PHẦN 5 — KẾT QUẢ THỰC TẾ (Beta Testing)

Chúng tôi chạy đợt Beta Testing trong 10 ngày với **28 QA Engineers và Developers** từ VinBrain, VinGroup và OneMount Group. Đây là số liệu đo được:

| Chỉ số | Trước | Sau | Cải thiện |
|---|---|---|---|
| Thời gian viết 1 test case | 15–20 phút | < 30 giây | **Nhanh hơn 30 lần** |
| Thời gian viết 1 kịch bản đầy đủ | 45–60 phút | < 2 phút (gồm cả review) | **Nhanh hơn 25 lần** |
| Độ phủ kịch bản (edge cases) | ~70% | > 95% | **+25%** |
| YAML chạy thành công ngay | 0% (phải viết tay) | **88.4%** | — |

Một Senior QA Lead tại VinBrain phản hồi: *"Từ ngày dùng hệ thống, khi PM update PRD, tôi chỉ cần upload file mới và nhấn Re-run Agent 1. Hệ thống tự cascade update. Trước đây việc này mất cả ngày."*

---

## PHẦN 6 — KIẾN TRÚC HỆ THỐNG

Hệ thống được xây dựng trên kiến trúc microservices tinh gọn với ba thành phần tách biệt:

- **Frontend** (React + TypeScript + Vite): Giao diện người dùng với Resizable Panel, hiển thị SSE streaming real-time từ AI
- **Backend** (Node.js + Express + Supabase): Orchestrator chính, quản lý workflow state, phân quyền và quota
- **Agents Service** (Python + FastAPI): Xử lý logic LLM, kết nối OpenAI GPT-4o

**Tại sao tách Agents ra riêng?** Vì Python là ngôn ngữ số một cho AI ecosystem, và tách riêng cho phép scale Agents Service độc lập mà không ảnh hưởng Backend.

**Tại sao SSE thay vì WebSocket?** Luồng dữ liệu chỉ đi một chiều Server → Client. SSE đơn giản hơn, native browser support, phù hợp hoàn toàn với use case streaming AI output.

**Tại sao Supabase?** PostgreSQL với Row Level Security đảm bảo data isolation ở tầng database — ngay cả khi có lỗi ở application logic, dữ liệu của user này không bao giờ bị trả về cho user khác.

---

## PHẦN 7 — SO SÁNH VỚI CÁC GIẢI PHÁP HIỆN TẠI

| Công cụ | Cách tiếp cận | Hạn chế |
|---|---|---|
| GitHub Copilot | Hỗ trợ developer viết code test | Cần developer biết code; không đọc PRD |
| Mabl / Testim | Record & Replay từ UI | Cần UI có sẵn; không làm việc từ tài liệu |
| **Hệ thống của chúng tôi** | Documentation-first, từ PRD | Không cần UI, không cần biết code |

Chúng tôi làm việc ở upstream hơn tất cả các tool hiện có — từ tài liệu văn bản thô, trước cả khi có một dòng code hay một màn hình UI.

---

## PHẦN 8 — NHỮNG GÌ CHÚNG TÔI CHƯA LÀM ĐƯỢC

Là người làm QA, tôi tin rằng sự trung thực về limitation quan trọng hơn việc tô vẽ.

**Hạn chế 1:** Chất lượng output phụ thuộc vào chất lượng tài liệu đầu vào. PRD mơ hồ → flows mơ hồ. HITL là safety net, không phải silver bullet.

**Hạn chế 2:** Chúng tôi validate YAML syntax nhưng chưa validate semantic correctness — AI có thể sinh bước test đúng format nhưng sai logic nghiệp vụ. Roadmap: tích hợp dry-run mode trên emulator.

**Hạn chế 3:** 28 tester là early evidence, không phải kết luận PMF hoàn toàn. Chúng tôi cần mở rộng cohort lên 200+ users.

---

## PHẦN 9 — ROADMAP

**Ngắn hạn (1 tháng):**
- Dry-run YAML trên emulator và báo kết quả ngay trong app
- Export thêm format: Playwright (Web), Espresso (Android native)
- Webhook trigger khi PRD thay đổi trên Confluence/Notion

**Trung hạn (3–6 tháng):**
- Fine-tune model riêng trên domain mobile testing
- Batch processing toàn bộ thư mục tài liệu
- VS Code extension cho QA làm việc ngay trong IDE

---

## PHẦN 10 — KẾT LUẬN

Trong 6 tuần, nhóm chúng tôi — **Đỗ Trọng Minh, Nguyễn Việt Trung và Chu Bá Tuấn Anh** — đã xây dựng một hệ thống đi từ zero đến Production-ready với:

- ✅ 3 AI Agent chuyên biệt hoạt động pipeline hoàn chỉnh
- ✅ Human-in-the-loop với Partial Rerun và Feedback Loop
- ✅ Pipeline Versioning (Draft → Committed) và Cascade Invalidation
- ✅ Credits/Quota System và Project Membership với phân quyền 4 cấp
- ✅ Giao diện đa ngôn ngữ (Anh/Việt), dark mode SaaS-grade
- ✅ Docker Compose, CI/CD, và deploy trên AWS EC2 Production
- ✅ 28 beta users, 88.4% YAML success rate

Hệ thống đang live tại: **https://a20-app-155.duckdns.org/**

Cảm ơn Ban Giám Khảo đã lắng nghe. Chúng tôi sẵn sàng nhận câu hỏi.

---
*Mobile Auto Testcase Generator · Nhóm 155 · VinUni AI Thực Chiến 2026*
