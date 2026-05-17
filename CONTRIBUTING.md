# Hướng dẫn Đóng góp (Contributing Guidelines)

Chào mừng bạn đến với dự án **Mobile Auto Testcase Generator**! Chúng tôi rất vui mừng khi nhận được sự quan tâm và đóng góp từ bạn. 

Tài liệu này cung cấp các tiêu chuẩn và quy trình để giúp việc đóng góp code của bạn trở nên dễ dàng và hiệu quả nhất.

---

## 1. Quy chuẩn Phát triển Code (Code Standards)

Để giữ cho codebase sạch sẽ và dễ bảo trì, vui lòng tuân thủ các quy tắc sau:

### 1.1. Frontend (React + TypeScript)
- **Formatting & Linting:** Sử dụng ESLint kết hợp với Prettier. Hãy chạy lệnh dưới đây trước khi commit:
  ```bash
  npm run lint
  npm run format
  ```
- **TypeScript:** Tuyệt đối không sử dụng kiểu dữ liệu `any`. Hãy luôn khai báo interfaces / types tường minh.
- **Components:** Các components UI nên tách biệt logic nghiệp vụ ra khỏi layout nếu có thể (sử dụng Custom Hooks).

### 1.2. Backend (Node.js)
- **Format:** Tuân thủ quy chuẩn viết code Javascript ES6.
- **RESTful API:** Các API endpoint mới phải tuân thủ chuẩn REST, trả về đúng HTTP status code và định dạng JSON đồng nhất:
  ```json
  { "status": "success", "data": { ... } }
  ```

### 1.3. AI Agents (Python)
- **Typing:** Sử dụng Python type hints (`def process_data(text: str) -> dict:`).
- **Format:** Code chuẩn PEP 8.
- **Prompts:** Lưu trữ prompts độc lập trong các file template hoặc class riêng biệt, không hard-code bừa bãi trong logic chính.

---

## 2. Quy trình làm việc với Git (Git Workflow)

Chúng tôi sử dụng quy trình **Git Flow / Feature Branching**:

1. **Fork** repository này về tài khoản của bạn (nếu đóng góp từ ngoài).
2. Tạo một branch mới từ branch `staging`:
   ```bash
   git checkout staging
   git pull origin staging
   git checkout -b feature/ten-tinh-nang
   ```
3. Commit code với thông điệp rõ ràng theo chuẩn **Conventional Commits**:
   - `feat: thêm tính năng X`
   - `fix: sửa lỗi Y`
   - `docs: cập nhật tài liệu Z`
   - `chore: cập nhật package.json`
4. Tạo Pull Request (PR) trỏ về branch `staging` của repository gốc.

---

## 3. Quy chuẩn Viết Tests (Testing)

Mọi tính năng mới hoặc bản vá lỗi nên đi kèm với test để tránh lỗi phát sinh (regression):

- **Backend tests:** Viết tests bằng **Jest** và **Supertest** tại thư mục `backend/tests/`. Chạy test bằng lệnh:
  ```bash
  npm run test
  ```
- **Frontend tests:** Viết unit/integration tests bằng **Vitest** và **React Testing Library** tại thư mục `frontend/tests/`. Chạy test bằng lệnh:
  ```bash
  npm run test
  ```
- **Agent tests:** Sử dụng **Pytest** để kiểm tra logic xử lý của các agent. Chạy bằng lệnh:
  ```bash
  pytest
  ```

---

## 4. Danh sách kiểm tra Pull Request (PR Checklist)

Trước khi gửi PR của bạn để review, hãy chắc chắn rằng bạn đã tích đủ các mục sau:

- [ ] Code build thành công ở cả Local và Docker mà không có lỗi.
- [ ] Đã chạy linter (`npm run lint` hoặc tương đương) và không có lỗi cảnh báo.
- [ ] Đã viết Unit Test đầy đủ và tất cả các test case đều PASS.
- [ ] Cập nhật file `CHANGELOG.md` nếu đóng góp của bạn tạo ra thay đổi lớn (breaking changes hoặc tính năng mới).
- [ ] Ghi rõ mô tả ngắn về những thay đổi trong Pull Request.
