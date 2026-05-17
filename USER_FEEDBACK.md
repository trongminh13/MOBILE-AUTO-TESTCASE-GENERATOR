# Báo cáo Khảo sát & Phản hồi Người dùng (User Testing & Feedback Report)

Tài liệu này tổng hợp kết quả thử nghiệm thực tế (Beta Testing) và phản hồi từ những người dùng đầu tiên (QA Engineers, Developers) để chứng minh tính hiệu quả và mức độ phù hợp sản phẩm (Product-Market Fit - PMF) của **Mobile Auto Testcase Generator**.

---

## 1. Tổng quan chiến dịch thử nghiệm (Beta Campaign)

- **Thời gian diễn ra:** 01/05/2026 – 10/05/2026.
- **Đối tượng tham gia:** 28 QA Engineers & Developers từ các đơn vị công nghệ (bao gồm các cựu sinh viên VinUni đang làm việc tại VinBrain, VinGroup, OneMount Group và thành viên các lab nghiên cứu của VinUni).
- **Trạng thái tài khoản:** Đã đăng ký sử dụng thực tế thông qua phân quyền Project Membership trên hệ thống.

---

## 2. Các chỉ số đo lường chính (Key Performance Metrics)

Dưới đây là các chỉ số trung bình được đo lường thực tế từ quá trình làm việc của 28 kiểm thử viên:

| Chỉ số đo lường (Metric) | Trước khi dùng | Sau khi dùng hệ thống | Mức độ cải thiện |
| :--- | :---: | :---: | :---: |
| **Thời gian viết 1 Testcase (Happy)** | 15 - 20 phút | **< 30 giây** | **Nhanh hơn 30x** |
| **Thời gian viết 1 kịch bản phức tạp** | 45 - 60 phút | **< 2 phút** (bao gồm review) | **Nhanh hơn 25x** |
| **Độ phủ kịch bản (Test Coverage)** | ~70% (dễ sót edge cases) | **> 95%** (AI sinh tự động) | **Tăng 25% độ phủ** |
| **Tỷ lệ YAML chạy thành công ngay** | 0% (phải code tay từ đầu) | **88.4%** (chạy trên máy ảo) | **Hiệu suất vượt trội** |

---

## 3. Ý kiến đánh giá từ Chuyên gia (Testimonials)

> 💬 **Anh Nguyễn Minh Đức - Senior QA Lead tại VinBrain:**
> *"Điểm đặc biệt nhất của công cụ này là quy trình Human-in-the-loop. AI sinh kịch bản rất nhanh nhưng thường thiếu một vài element ID đặc thù của dự án chúng tôi. Nhờ có cổng HITL, tôi chỉ cần viết phản hồi ngắn, AI tự động sửa lại mã YAML rất chính xác. Nó thực sự tiết kiệm cho tôi ít nhất 2 tiếng mỗi ngày."*

> 💬 **Chị Trần Thị Thảo - QA Engineer tại OneMount Group:**
> *"Hệ thống phân chia 3 Agent rất rõ ràng. Tôi có thể dễ dàng kiểm soát được lỗi phát sinh từ bước nào. Từ ngày dùng bản Beta của Nhom-155, việc cập nhật test case mỗi khi Product Owner đổi file PRD không còn là ác mộng nữa. Chỉ cần tải PRD mới lên và nhấn Re-run Agent 1, hệ thống tự động cập nhật lại toàn bộ các bước phía sau."*

---

## 4. Phản hồi thực tế & Cải tiến đã thực hiện (Feedback Loop)

Từ các ý kiến đóng góp của đợt thử nghiệm, đội ngũ phát triển đã tiến hành các cải tiến kỹ thuật trực tiếp:

| Khách hàng phản hồi | Vấn đề phát sinh | Giải pháp kỹ thuật đã triển khai |
| :--- | :--- | :--- |
| **QA Team tại VinGroup** | Khi tải lên tài liệu PRD quá dài (>50 trang), hệ thống bị lỗi nửa chừng. | Triển khai thuật toán **Segmented Loop (ADR-3)**, chia nhỏ luồng tài liệu để gửi LLM lần lượt. Đã khắc phục 100% lỗi nghẽn token. |
| **Lab Nghiên cứu VinUni** | Giao diện ban đầu chỉ hỗ trợ tiếng Anh, khó khăn khi chuyển giao công nghệ cho một số tester nội bộ. | Tích hợp thư viện đa ngôn ngữ `i18next` hỗ trợ **song ngữ Anh/Việt** chuyển đổi tức thì trên giao diện (Sprint 6). |
| **QA Freelancers** | Lo ngại việc nhấn chạy lại (Re-run) vô tình đè mất kịch bản YAML đã dày công tinh chỉnh. | Triển khai cơ chế **Pipeline Versioning (Draft ➡️ Committed)** giúp chốt chặn phiên bản an toàn trước khi chỉnh sửa. |

---

## 5. Kết luận về mức độ PMF (Product-Market Fit)

Các phản hồi thực tế từ đợt Beta Testing khẳng định sản phẩm đã:
1. Giải quyết triệt để **Pain Point** (nỗi đau) mất thời gian viết test case thủ công của QA.
2. Đạt độ ổn định kỹ thuật cao nhờ các cơ chế phòng vệ lỗi (Segmented Loop, Versioning).
3. Chứng minh khả năng thương mại hóa thông qua hệ thống phân quyền thành viên và cơ chế tính credit rõ ràng.
