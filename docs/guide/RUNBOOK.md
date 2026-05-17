# Incident Response Runbook

Tài liệu này hướng dẫn các thao tác xử lý sự cố (Incident Response) và vận hành cơ bản (Operations) cho hệ thống Mobile Auto Testcase Generator.

## 1. Khởi động lại dịch vụ (Service Restart)

Nếu hệ thống bị treo hoặc backend báo lỗi `502 Bad Gateway` / `503 Service Unavailable`:

### Môi trường Local (Docker)
```bash
# Restart toàn bộ hệ thống
docker-compose restart

# Restart một service cụ thể (ví dụ: agents)
docker-compose restart agents
```

### Môi trường Production (Render)
1. Đăng nhập vào [Render Dashboard](https://dashboard.render.com).
2. Chọn Web Service `backend`.
3. Nhấn nút **Manual Deploy** > **Clear build cache & deploy** (hoặc nhấn Restart service).

## 2. Lỗi giới hạn gọi API (LLM Rate Limit / Quota Exceeded)

**Triệu chứng:** Agent trả về lỗi `429 Too Many Requests` hoặc `Insufficient Quota`.

**Xử lý:**
1. **Kiểm tra API Key:** Đảm bảo `OPENAI_API_KEY` (hoặc Gemini) trong file `.env` của thư mục `agents/` vẫn còn tiền và chưa bị khóa.
2. **Cấp phát lại API Key:**
   - Cập nhật key mới trong `.env` (Local) hoặc Dashboard biến môi trường (Render/Modal).
   - Khởi động lại container Agent: `docker-compose restart agents`.
3. **Nếu dùng Local LLM (Ollama/LMStudio):**
   - Đảm bảo host-machine đang mở cổng tương ứng (Ollama mặc định là `11434`, LMStudio là `1234`).
   - Kiểm tra `AGENTS_BASE_URL` trong `.env` đang trỏ đúng về `http://host.docker.internal:11434/v1`.

## 3. Mất kết nối Database (Database Connection Loss)

**Triệu chứng:** Backend báo lỗi `Cannot read properties of null (reading 'query')` hoặc `Connection pool exhausted`.

**Xử lý:**
1. **Kiểm tra Supabase Dashboard:** Đăng nhập vào Supabase, kiểm tra tab **Database** > **Health** xem có báo lỗi hay quá tải không.
2. **Restart Connection Pool:** Trong phần Database Settings của Supabase, chọn Restart Database.
3. **Kiểm tra môi trường:** Đảm bảo `SUPABASE_URL` và `SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY` (backend) hợp lệ và không bị thu hồi.

## 4. Disaster Recovery (Khôi phục thảm họa)

Trong trường hợp database bị mất dữ liệu ngoài ý muốn:
1. Supabase tự động backup toàn bộ cơ sở dữ liệu hàng ngày (PITR - Point in Time Recovery nếu ở gói Pro).
2. Vào Supabase Dashboard > **Database** > **Backups**.
3. Chọn bản backup gần nhất và nhấn **Restore**. Lưu ý: quá trình restore sẽ làm gián đoạn dịch vụ khoảng 5-15 phút.

## 5. Khôi phục Trạng thái Task (Fixing Stuck Tasks)

Nếu một Task Agent bị treo ở trạng thái `processing` do server crash giữa chừng:
1. Đăng nhập với quyền Admin vào ứng dụng (Admin Panel).
2. Chọn task bị treo và chuyển trạng thái về `failed` hoặc xóa task.
3. Người dùng có thể sử dụng tính năng **Rerun** để chạy lại tác vụ.
