# Ngân hàng câu hỏi thuyết trình — Mobile Auto Testcase Generator
*Nhóm 155 · A20 · Khóa học AI Thực Chiến*

---

## 🟢 MỨC 1 — Câu hỏi cơ bản về Sản phẩm

**Q1. Sản phẩm của các bạn giải quyết vấn đề gì?**

Hiện tại, một QA Engineer trung bình mất từ 2 đến 5 ngày làm việc để viết đầy đủ test case cho một tính năng mới — bao gồm: đọc tài liệu PRD, xác định các luồng nghiệp vụ, thiết kế kịch bản Happy/Negative/Edge case, rồi mới viết automation script. Quá trình này tốn nhiều thời gian, không nhất quán giữa các người và dễ bỏ sót edge case. Hệ thống của chúng tôi tự động hóa toàn bộ pipeline đó bằng 3 AI Agent chuyên biệt, đưa thời gian xuống dưới 5 phút cho một bộ test case hoàn chỉnh.

---

**Q2. Người dùng mục tiêu của sản phẩm là ai?**

Đối tượng chính là QA Engineers và Test Automation Engineers — những người phải thường xuyên đọc PRD và viết test case thủ công. Đối tượng thứ hai là các nhóm phát triển nhỏ không có QA chuyên biệt nhưng vẫn cần đảm bảo chất lượng phần mềm. Sản phẩm phù hợp nhất với các dự án mobile app có tài liệu PRD và User Flow được viết rõ ràng.

---

**Q3. Tại sao dùng 3 Agent riêng biệt, không phải 1 Agent làm tất cả?**

Khi thử nghiệm với 1 Agent duy nhất xử lý toàn bộ từ PRD → YAML, chúng tôi gặp 3 vấn đề: (1) Tỷ lệ hallucination cao — AI cố gắng làm quá nhiều việc cùng lúc dẫn đến thiếu nhất quán, (2) Không thể debug được khi output sai — không biết lỗi từ bước nào, (3) Không thể cải thiện từng phần độc lập. Với 3 Agent tách biệt, mỗi Agent có nhiệm vụ chuyên biệt và rõ ràng: Agent 1 chỉ chuẩn hóa luồng, Agent 2 chỉ thiết kế kịch bản, Agent 3 chỉ sinh YAML. Khi output sai, ta biết ngay lỗi ở Agent nào và cải thiện đúng điểm đó.

---

**Q4. Output cuối cùng của hệ thống là gì?**

Output là file YAML theo chuẩn AutoMobile Platform — một framework automation test cho mobile. File này chứa các bước thực thi automation cụ thể: tap, input, swipe, assert... kèm theo element ID của từng UI component. File YAML này có thể chạy trực tiếp trên máy ảo hoặc thiết bị thật mà không cần QA phải viết thêm một dòng code nào.

---

**Q5. Hệ thống này có thể thay thế hoàn toàn QA Engineer không?**

Không, và đây là điều chúng tôi thiết kế có chủ đích. AI có thể sinh ra 80–90% công việc thô một cách nhanh chóng và nhất quán, nhưng AI không hiểu được context nghiệp vụ đặc thù của từng công ty — ví dụ: quy tắc kinh doanh nội bộ, element ID thực tế của ứng dụng, hay các edge case chỉ xảy ra trong môi trường production cụ thể. Đó là lý do hệ thống tích hợp cơ chế Human-in-the-loop — QA review và điều chỉnh output của AI tại từng bước trước khi đi tiếp.

---

**Q6. Sản phẩm đã có người dùng thật chưa?**

Có. Chúng tôi đã chạy đợt Beta Testing trong 10 ngày (01/05–10/05/2026) với 28 QA Engineers và Developers từ VinBrain, VinGroup và OneMount Group. Kết quả đo được: thời gian viết một test case giảm từ 15–20 phút xuống dưới 30 giây (nhanh hơn 30 lần), độ phủ kịch bản tăng từ khoảng 70% lên trên 95%, và 88.4% file YAML sinh ra chạy thành công ngay trên máy ảo mà không cần chỉnh sửa.

---

**Q7. Sự khác biệt cụ thể giữa 3 Agent là gì?**

Agent 1 — Flow Normalization: đọc file tài liệu thô (PDF, DOCX, Markdown), trích xuất và chuẩn hóa các luồng người dùng thành cấu trúc JSON machine-readable. Đầu ra là danh sách flows với các bước tuần tự.

Agent 2 — Test Scenario Design: đóng vai Senior QA, đọc các flows từ Agent 1 và thiết kế kịch bản kiểm thử đầy đủ cho từng flow: Happy path, Negative case, Edge case, Validation case và Business Rule case. Đầu ra là JSON test scenarios chi tiết với preconditions, steps, test data và expected outcome.

Agent 3 — YAML Generation: đọc test scenarios từ Agent 2, ánh xạ các bước kiểm thử vào các UI selectors và action cụ thể, sinh ra file AutoMobile YAML có thể thực thi. Không thiết kế thêm logic mới, chỉ dịch từ ngôn ngữ người sang ngôn ngữ máy.

---

## 🟡 MỨC 2 — Câu hỏi kỹ thuật trung bình

**Q8. Tại sao chọn SSE thay vì WebSocket?**

Yêu cầu của chúng tôi rất rõ ràng: dữ liệu chỉ cần đi một chiều từ server về client để hiển thị output AI theo thời gian thực. WebSocket là giao thức hai chiều — overhead thiết lập cao hơn, phức tạp hơn để implement, và không phù hợp khi client không cần gửi data ngược lại trong quá trình streaming. SSE là native browser API, đơn giản hơn, và hoàn toàn đáp ứng đủ use case này. Nếu sau này cần tương tác hai chiều (ví dụ: user gửi lệnh dừng agent giữa chừng), chúng tôi sẽ xem xét chuyển sang WebSocket hoặc dùng một HTTP endpoint riêng cho control channel.

---

**Q9. Token Overflow là gì và giải quyết như thế nào?**

Token Overflow xảy ra khi chúng tôi gửi toàn bộ 20+ flows vào một lần gọi LLM — tổng số token vượt quá context window của model, dẫn đến việc model cắt đuôi output, sinh ra JSON không hợp lệ, và frontend parse lỗi. Chúng tôi phát hiện bug này ở Tuần 2 và giải quyết bằng Segmented Loop: thay vì gửi tất cả flows trong một call, chúng tôi gọi LLM lần lượt, mỗi call xử lý đúng một flow duy nhất, sau đó merge các kết quả JSON lại. Kể từ đó, tỷ lệ lỗi truncation là 0%.

---

**Q10. Pipeline Versioning (Draft/Committed) hoạt động thế nào?**

Sau mỗi lần Agent chạy xong, kết quả được lưu ở trạng thái Draft. Ở trạng thái này, user có thể xem output nhưng chưa thể chạy Agent tiếp theo. User phải chủ động nhấn "Commit" để chốt phiên bản — lúc này trạng thái chuyển thành Committed và nút chạy Agent kế tiếp mới được kích hoạt. Nếu user chạy lại Agent 1, kết quả của Agent 2 và 3 tự động chuyển sang Stale — hệ thống biết rằng downstream data không còn đồng bộ với upstream mới. Cơ chế này quan trọng để tránh vô tình chạy Agent 3 dựa trên kịch bản đã lỗi thời.

---

**Q11. Tại sao output trung gian là JSON, không phải Markdown?**

Chúng tôi đã thử Markdown trước. Vấn đề là Markdown không có schema cố định — khi model sinh ra một heading hơi khác, hay indent sai, parser của chúng tôi break. Với file PRD lớn và nhiều flows, tỷ lệ parse thất bại khá cao. JSON buộc model phải tuân theo schema tường minh, và dễ dàng validate bằng JSON Schema. Nếu JSON không hợp lệ, chúng tôi có thể detect ngay và retry. Đây là quyết định kỹ thuật được ghi lại chính thức trong ADR-2 của dự án.

---

**Q12. Human-in-the-loop hoạt động như thế nào trong thực tế?**

Sau khi Agent 1 chạy xong và hiển thị danh sách flows, QA Engineer đọc qua và có 3 lựa chọn: (1) Commit — đồng ý với kết quả và chạy Agent 2 tiếp theo; (2) Gửi Feedback Prompt — nhập mô tả bằng ngôn ngữ tự nhiên như "Flow đăng nhập thiếu bước xác thực OTP, hãy bổ sung", Agent sẽ re-run và điều chỉnh theo feedback đó; (3) Partial Rerun — chọn chỉ một số flows cụ thể để re-run, phần còn lại giữ nguyên — tính năng này tiết kiệm rất nhiều thời gian khi chỉ muốn sửa một phần nhỏ.

---

**Q13. Cascade Invalidation là gì? Ví dụ cụ thể?**

Cascade Invalidation là cơ chế tự động vô hiệu hóa dữ liệu downstream khi upstream thay đổi. Ví dụ: Project đang có flow Analysis từ PRD cũ. PM cập nhật PRD với tính năng mới. QA tải PRD mới lên và re-run Agent 1. Ngay lập tức, hệ thống đánh dấu kết quả Agent 2 (Test Scenarios) và Agent 3 (YAML) là Stale — UI hiển thị cảnh báo "Dữ liệu có thể không còn chính xác". QA không cần nhớ thủ công phải chạy lại gì — hệ thống tự tracking.

---

**Q14. Tại sao chọn Supabase?**

Ba lý do chính: (1) PostgreSQL là database quen thuộc với team, có quan hệ rõ ràng phù hợp với data model phức tạp của pipeline; (2) Row Level Security built-in cho phép enforce data isolation ở tầng database, không phụ thuộc hoàn toàn vào application logic; (3) Supabase Storage cho file upload và Supabase Auth cho authentication đã được tích hợp sẵn, giúp team setup xong infrastructure trong 1 ngày thay vì 1 tuần. Trade-off là vendor lock-in, nhưng đối với scope 6 tuần thì đây là quyết định đúng đắn.

---

**Q15. Session Restore hoạt động thế nào khi user reload?**

Frontend dùng Zustand với persisted middleware — các state quan trọng gồm `project_id`, `task_id` của từng Agent, và `document_ids` đã chọn được lưu vào localStorage. Khi user reload trang, app khởi động lại và đọc state từ localStorage, sau đó tự động gọi API backend để fetch lại kết quả của các task đang active. User không mất tiến trình làm việc. Nếu task đã expired hoặc bị xóa, app hiển thị thông báo và reset về trạng thái ban đầu.

---

**Q16. Hệ thống xử lý concurrency thế nào?**

Mỗi lần user chạy Agent, backend tạo một record `workflow_task` mới trong database với `task_id` UUID riêng biệt. Record này track toàn bộ trạng thái, input hash và output của task đó. SSE stream được mở per-connection, hoàn toàn độc lập nhau. Agents Service dùng FastAPI với async/await — nhiều requests được xử lý đồng thời mà không block lẫn nhau. Không có shared mutable state giữa các task. Với quy mô hiện tại, kiến trúc này xử lý tốt hàng chục concurrent users.

---

## 🟠 MỨC 3 — Câu hỏi nâng cao về System Design

**Q17. Kiến trúc có scale được không? Bottleneck ở đâu?**

Bottleneck rõ ràng nhất là hai điểm: (1) LLM API rate limit của OpenAI — khi nhiều users chạy đồng thời, số lượng API calls tăng nhanh và có thể chạm giới hạn; (2) Agents Service single instance — hiện tại chạy một FastAPI process duy nhất. Giải pháp scale theo lộ trình: trước tiên là horizontal scaling Agents Service qua Docker Swarm hoặc Kubernetes, sau đó thêm Redis queue để buffer và rate-limit LLM calls, cuối cùng là caching output Agent 1 theo document content hash để tránh gọi LLM lại cho cùng một file. Backend Node.js và Supabase có thể scale độc lập dễ dàng hơn.

---

**Q18. Nếu OpenAI bị sập giữa chừng thì sao?**

Hiện tại, nếu LLM API fail, task chuyển sang trạng thái `failed` và SSE stream đóng lại. User thấy thông báo lỗi và có thể Re-run từ bước đó. Đây là limitation hiện tại. Cải tiến theo kế hoạch: (1) Retry với exponential backoff cho transient errors; (2) Checkpoint kết quả sau từng batch trong Segmented Loop — nếu fail ở flow thứ 8/15, không cần làm lại từ flow 1; (3) Fallback LLM provider (Gemini hoặc Local LLM) nếu OpenAI không khả dụng. Hệ thống đã được thiết kế để swap LLM provider chỉ qua env variable.

---

**Q19. Tại sao Agents Service dùng Python/FastAPI, không tích hợp vào Backend Node.js?**

Python là ngôn ngữ số một cho AI/ML ecosystem — LangChain, Hugging Face, các thư viện xử lý văn bản đều tốt nhất trên Python. Nếu tích hợp vào Node.js, chúng tôi phải gọi Python subprocess hoặc dùng các binding kém tin cậy hơn. Tách riêng còn mang lại lợi ích scale độc lập — khi nhu cầu AI tăng, chỉ cần scale Agents Service mà không cần scale Backend. Trade-off là thêm một hop mạng, nhưng trong Docker network overhead là không đáng kể.

---

**Q20. Data isolation giữa các project/user được đảm bảo như thế nào?**

Có hai tầng bảo vệ. Tầng thứ nhất là Supabase Row Level Security — mọi query đến database đều tự động được filter theo `user_id` ở tầng database, không phụ thuộc vào application code. Tầng thứ hai là Project Membership — mỗi thao tác mutation (upload, run agent, commit) đều verify role của user trong project đó trước khi thực thi. Ngay cả khi có lỗi ở application logic, RLS vẫn là tuyến phòng thủ cuối cùng ngăn data leakage.

---

## 🔴 MỨC 4 — Câu hỏi khó / Phản biện

**Q21. Nếu scale lên hàng trăm instance, kiến trúc thay đổi gì?**

Sẽ cần thay đổi theo hướng: (1) Tách Agents thành async job queue dùng Celery và Redis thay vì gọi HTTP trực tiếp — user submit job, nhận task_id, poll hoặc dùng WebSocket để nhận kết quả; (2) Kubernetes với Horizontal Pod Autoscaler để tự động scale Agents Service theo CPU/memory; (3) Redis caching layer cho document content và agent output theo hash; (4) CDN cho static frontend assets; (5) PostgreSQL read replica cho queries thống kê; (6) Prometheus và Grafana cho monitoring. Backend Node.js giữ stateless để scale dễ dàng.

---

**Q22. Content Hash trong Staleness Check hoạt động thế nào?**

Mỗi khi Agent chạy xong, backend tính SHA-256 hash của toàn bộ output content JSON và lưu vào field `outputContentHash` của task record. Khi Agent downstream chuẩn bị chạy, nó lấy `outputContentHash` của Agent upstream và so sánh với `inputContentHash` đang lưu trong task record của mình. Nếu hai hash khác nhau, nghĩa là upstream đã thay đổi kể từ lần downstream chạy cuối — task downstream được đánh dấu Stale. Đây là cơ chế lightweight, không cần so sánh toàn bộ content.

---

**Q23. Bảo mật API Key trong Production thế nào?**

API Keys không bao giờ được commit vào git — có `.gitignore` và `.env.example` để document structure mà không expose values. Trên Production chạy trên AWS EC2, keys được inject qua OS environment variables khi start container, không nằm trong image. Nếu key bị lộ, có thể rotate ngay bằng cách cập nhật env và restart service mà không cần rebuild image. Supabase Service Role Key chỉ tồn tại ở backend, không bao giờ expose ra frontend.

---

**Q24. Output YAML của Agent 3 có 100% đúng không?**

Không, và chúng tôi không pretend rằng nó đúng 100%. Từ beta testing, 88.4% file YAML chạy thành công ngay. 11.6% còn lại cần chỉnh sửa nhỏ — thường là sai element ID hoặc thiếu một assertion step. Đây là lý do HITL tồn tại: QA review output của Agent 3 trước khi đưa vào CI/CD pipeline. AI xử lý 90% công việc thô nhanh chóng, QA điều chỉnh 10% còn lại với context thực tế. Tổng thời gian vẫn nhanh hơn viết tay từ đầu rất nhiều.

---

**Q25. Tại sao chọn AutoMobile YAML format mà không phải Playwright hay Cypress?**

AutoMobile Platform là framework mobile testing mà bài toán cụ thể của chúng tôi hướng đến. Tuy nhiên, kiến trúc Agent 3 được thiết kế có `framework` parameter — Agent 3 nhận framework làm input và sinh code phù hợp với framework đó. Hiện tại support AutoMobile YAML, nhưng hoàn toàn có thể extend sang Playwright, Espresso hoặc XCUITest mà không cần thay đổi Agent 1 và Agent 2. Đây là điểm mạnh của kiến trúc tách biệt: chỉ cần viết thêm prompt template cho Agent 3 với framework mới.

---

**Q26. Nếu PRD được viết mơ hồ, hệ thống xử lý thế nào?**

Đây là limitation thật sự và chúng tôi thẳng thắn nhận nó: garbage in, garbage out. Nếu PRD thiếu rõ ràng, Agent 1 sẽ sinh ra flows không đầy đủ hoặc không chính xác. Hệ thống giảm thiểu rủi ro bằng HITL tại bước 2 — QA review flows của Agent 1 trước khi chạy tiếp. Nếu flow sai, QA gửi feedback và Agent 1 re-run với context bổ sung. Về dài hạn, chúng tôi đang xem xét thêm một bước pre-validation: AI đặt câu hỏi clarification nếu phát hiện PRD có phần mơ hồ trước khi generate flows.

---

**Q27. Làm sao chứng minh YAML đúng về nghiệp vụ, không chỉ đúng syntax?**

Thành thật mà nói, đây là gap hiện tại của hệ thống. Chúng tôi validate JSON syntax của output Agent 2 và YAML syntax của output Agent 3, nhưng chưa validate semantic correctness — tức là "bước test này có đúng với intent của QA không?". Giải pháp đề xuất theo roadmap: (1) Tích hợp AutoMobile YAML schema validator để kiểm tra chuẩn format cụ thể; (2) Thêm dry-run mode — chạy thử YAML trên emulator và báo cáo kết quả; (3) Long-term: fine-tune model trên domain mobile testing với labeled dataset từ các YAML đã được QA verify.

---

**Q28. Business Model của sản phẩm là gì?**

Chúng tôi đã implement sẵn cơ sở hạ tầng cho việc monetize: hệ thống Credits/Quota đã có, Admin Panel quản lý user và cấp credits đã có. Business model theo kế hoạch: Freemium với X lần chạy Agent mỗi tháng miễn phí để users trải nghiệm, Pro Plan với unlimited runs và priority queue, Enterprise với on-premise deployment dùng LLM nội bộ — không gửi data ra ngoài — và SLA kèm integration với Jira, Confluence. Thị trường QA Automation tools toàn cầu đang ở mức 15 tỷ USD và tăng trưởng 15% mỗi năm.

---

**Q29. So với GitHub Copilot, Mabl, Testim — sản phẩm này khác gì?**

Ba tool này giải quyết bài toán khác nhau. GitHub Copilot hỗ trợ developer viết code test — nó cần developer biết viết code và biết mình cần test gì. Mabl và Testim là record-and-replay tools — cần UI có sẵn để record interaction, không thể làm việc từ tài liệu. Sản phẩm của chúng tôi làm việc ở upstream hơn: từ tài liệu văn bản thô PRD, trước cả khi có UI. QA không cần biết code, không cần UI running. Đây là một niche khác biệt rõ ràng: Documentation-first Test Automation.

---

**Q30. Nếu OpenAI tăng giá, hệ thống có bị ảnh hưởng nhiều không?**

Hệ thống được thiết kế có LLM abstraction layer từ đầu. Toàn bộ cấu hình LLM nằm trong environment variables: `OPENAI_API_BASE`, `OPENAI_API_KEY`, `DEFAULT_MODEL`. Để chuyển sang Gemini, chỉ cần đổi `OPENAI_API_BASE` sang endpoint Gemini OpenAI-compatible và đổi model name — không sửa một dòng code nào. Để chuyển sang Local LLM (Ollama), đổi `OPENAI_API_BASE` sang `http://localhost:11434/v1`. Chúng tôi đã test cả Local LLM trong quá trình phát triển để tiết kiệm chi phí API.

---

**Q31. Tài liệu nhạy cảm upload lên được bảo vệ thế nào?**

Ba tầng bảo vệ: (1) Data isolation qua Supabase RLS — không thể query file của người khác dù biết URL; (2) File URL là signed URL với thời hạn hết hạn — không thể share link tồn tại vĩnh viễn; (3) Với nhu cầu enterprise không muốn gửi data ra ngoài, hệ thống hỗ trợ on-premise deployment với Local LLM — toàn bộ xử lý nằm trong mạng nội bộ, zero data ra internet. Điểm cần cải thiện thêm là encryption at rest và audit log chi tiết cho data access.

---

**Q32. Tại sao không dùng LangGraph hay CrewAI thay vì tự build?**

Ở Tuần 1 khi bắt đầu, LangGraph v0.x còn khá unstable với nhiều breaking changes. CrewAI có overhead thiết lập cao và thiếu flexibility cho use case của chúng tôi — chúng tôi cần mỗi Agent là một HTTP endpoint độc lập để test riêng lẻ và deploy riêng. Tự build cho phép full control: chúng tôi biết chính xác mỗi Agent nhận input gì, trả về gì, và có thể test từng Agent trong isolation với pytest. Trade-off là phải tự handle retry và error propagation, nhưng đây là trade-off đúng đắn cho scope dự án 6 tuần.

---

**Q33. 28 tester có đủ để claim Product-Market Fit không?**

Thành thật mà nói: 28 người là early evidence, không phải kết luận thống kê chắc chắn. Chúng tôi không claim đã đạt PMF hoàn toàn. Những gì chúng tôi có là strong early signal: số liệu định lượng đo được (30x faster, 25% coverage improvement), qualitative feedback từ practitioners thực tế đang dùng trong môi trường công việc thật, và feedback đã được đưa vào cải thiện sản phẩm (Segmented Loop, Versioning, i18n). Bước tiếp theo cần mở rộng lên 200+ users với cohort đa dạng hơn.

---

## ⚫ MỨC 5 — Câu hỏi "bẫy" của giám khảo

**Q34. Code của các bạn có thực sự "AI maintain được" không?**

Có bằng chứng cụ thể. Chúng tôi có file `CLAUDE.md` và `AGENTS.md` ở root directory — đây là context files chuẩn hóa cho AI coding agents. `CLAUDE.md` document toàn bộ architecture, coding conventions, workflow, và các gotchas quan trọng theo đúng format mà Claude Code đọc được. `AGENTS.md` document agent capabilities và constraints. Trong thực tế, chúng tôi đã dùng Claude Code và Gemini AG để implement nhiều tính năng chính trong dự án. AI đọc những file này và đưa ra code phù hợp với kiến trúc hiện có mà không cần giải thích lại từ đầu.

---

**Q35. Nếu AI fail trong lúc demo live thì sao?**

Chúng tôi chuẩn bị hai lớp phòng bị. Lớp thứ nhất là screen recording backup của toàn bộ flow từ upload PRD đến output YAML final — nếu network hay API có vấn đề, chúng tôi chiếu video. Lớp thứ hai: nếu AI fail và sinh ra kết quả không tốt, đó thực ra là cơ hội demo tốt nhất cho HITL — chúng tôi nhập feedback, AI tự sửa, và show rằng hệ thống không phụ thuộc vào AI làm đúng 100% ngay lần đầu.

---

**Q36. WORKLOG và JOURNAL có phải AI viết hộ không?**

AI hỗ trợ format, cải thiện câu văn và structure của tài liệu. Nhưng nội dung — tên thành viên, bug thực tế xảy ra ở tuần nào, quyết định kỹ thuật và lý do, timeline cụ thể — là do nhóm tự ghi lại trong quá trình làm thật. Mọi bug được mô tả trong JOURNAL đều có thể trace lại qua git commit history với timestamp tương ứng. Đây là cách nhóm chúng tôi sử dụng AI: AI làm công cụ, con người quyết định nội dung.

---

**Q37. QA không biết prompt engineering có dùng được hệ thống không?**

Hoàn toàn dùng được, vì chúng tôi thiết kế có chủ đích không để lộ prompt ra ngoài. User chỉ làm hai việc: upload tài liệu và click Run. System prompt của từng Agent được viết và tối ưu sẵn bởi nhóm, ẩn hoàn toàn với user. Khi dùng HITL Feedback, user chỉ cần viết bằng ngôn ngữ tự nhiên bình thường như "Thêm test case cho trường hợp mạng chậm" hay "Bước 3 trong flow thanh toán thiếu assertion" — không cần biết prompt engineering gì cả.

---

**Q38. Điểm yếu lớn nhất của sản phẩm là gì?**

Có bốn điểm yếu chúng tôi nhận thức rõ. Thứ nhất và quan trọng nhất: chất lượng output hoàn toàn phụ thuộc vào chất lượng tài liệu đầu vào — PRD mơ hồ sẽ sinh flows mơ hồ. Thứ hai: chúng tôi validate syntax YAML nhưng chưa validate semantic correctness — AI có thể sinh ra bước test đúng format nhưng sai logic nghiệp vụ. Thứ ba: sample size beta testing 28 người còn nhỏ để confirm PMF thật sự. Thứ tư: chưa có E2E test Playwright để đảm bảo regression khi thay đổi lớn. Những điểm yếu này đều có roadmap cụ thể để giải quyết.

---

*Tổng cộng: **38 câu hỏi** với câu trả lời đầy đủ từ góc độ Senior QA.*
*Ôn kỹ Q21–Q38 — đây là vùng điểm phân biệt cao nhất.*
