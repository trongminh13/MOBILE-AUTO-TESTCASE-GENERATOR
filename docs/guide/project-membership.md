# Project Manager & Membership Guide

Tài liệu này tóm tắt cơ chế quản lý project, thành viên và phân quyền theo user.

---

## 1. Tổng quan

Mỗi project có danh sách thành viên riêng. User chỉ nhìn thấy và thao tác được với các project mà họ là thành viên.

Các thao tác chính:

- Tạo project mới.
- Chọn project đang làm việc từ panel bên trái.
- Xem/cập nhật thông tin project.
- Quản lý thành viên và lời mời.
- Phân quyền theo 4 role: `owner`, `admin`, `editor`, `viewer`.

Project cũ trước khi có membership không được backfill tự động. Với môi trường đã có dữ liệu cũ, nên reset/migrate lại database hoặc tạo membership thủ công có chủ đích.

---

## 2. Các role

| Role     | Mục đích           | Quyền chính                                                                                               |
| -------- | ------------------ | --------------------------------------------------------------------------------------------------------- |
| `owner`  | Chủ sở hữu project | Toàn quyền: đổi tên/xóa project, quản lý thành viên, mời user, đổi role, xóa dữ liệu, chạy workflow       |
| `admin`  | Quản trị project   | Quản lý thành viên và nội dung, mời user, đổi role non-owner; không được xóa project hoặc chỉnh/xóa owner |
| `editor` | Người làm nội dung | Upload/sửa/xóa document/folder, chạy Agent 1/2/3, xem kết quả; không quản lý thành viên                   |
| `viewer` | Người chỉ xem      | Xem project, document, workflow result và thành viên; không upload, không sửa, không chạy agent           |

UI hiện hiển thị role bằng badge màu:

- `owner`: đỏ nhạt.
- `admin`: vàng.
- `editor`: xanh primary.
- `viewer`: trung tính.

---

## 3. Tạo và chọn project

### Tạo project

1. Mở app.
2. Ở panel **Dự án** bên trái, bấm nút `+` hoặc **Tạo dự án mới**.
3. Nhập tên project.
4. Bấm **Tạo dự án**.

Sau khi tạo, user hiện tại tự động trở thành `owner` của project đó.

### Chọn project

1. Click project trong panel bên trái.
2. Project được chọn sẽ trở thành project hiện hành.
3. Các màn Document, Flow Analysis, Test Scenarios và YAML Export sẽ làm việc theo project hiện hành.

Khi đổi project, app sẽ reset trạng thái workflow đang mở để tránh nhầm dữ liệu giữa các project.

---

## 4. Project Settings

Mở Project Settings bằng icon bánh răng ở từng project trong panel bên trái.

Trang settings có nút **Về trang chính** ở đầu trang để quay lại workflow chính.

### Tab Thông tin

Owner/Admin có thể:

- Đổi tên project.
- Lưu tên mới.

Owner có thêm quyền:

- Xóa project.

Editor/Viewer chỉ xem thông tin project. Các control bị khóa sẽ có tooltip giải thích lý do.

### Tab Quyền truy cập

Tab này gộp quản lý thành viên và lời mời.

Phần **Thành viên** hiển thị:

- Tên/email hoặc user id.
- Role hiện tại.
- Control đổi role nếu user hiện tại có quyền.
- Nút xóa thành viên nếu user hiện tại có quyền.

Phần **Lời mời đang chờ** chỉ hiển thị với Owner/Admin:

- Form nhập email.
- Chọn role mời: `admin`, `editor`, hoặc `viewer`.
- Danh sách lời mời `pending`.
- Nút thu hồi lời mời.

Lời mời đã được accept hoặc email đã là thành viên sẽ không còn hiển thị trong phần lời mời đang chờ.

---

## 5. Mời và chấp nhận lời mời

### Mời thành viên

Owner/Admin thực hiện:

1. Vào Project Settings.
2. Mở tab **Quyền truy cập**.
3. Nhập email người được mời.
4. Chọn role.
5. Bấm **Mời**.

Hiện tại invitation là in-app only, chưa gửi email thật.

### Chấp nhận lời mời

Người được mời thực hiện:

1. Đăng nhập bằng đúng email được mời.
2. Bấm icon chuông thông báo ở top bar.
3. Xem lời mời theo tên project.
4. Bấm **Chấp nhận**.

Sau khi accept:

- App refresh danh sách project.
- Chuyển project hiện hành sang project vừa tham gia.
- Điều hướng về trang chính.
- Hiển thị thông báo đã tham gia project.

---

## 6. Quyền theo workflow chính

| Chức năng                   | Owner | Admin                            | Editor | Viewer |
| --------------------------- | ----- | -------------------------------- | ------ | ------ |
| Xem project/tree/document   | Có    | Có                               | Có     | Có     |
| Preview document/result     | Có    | Có                               | Có     | Có     |
| Upload document             | Có    | Có                               | Có     | Không  |
| Tạo/sửa/xóa folder/document | Có    | Có                               | Có     | Không  |
| Chạy Agent 1/2/3            | Có    | Có                               | Có     | Không  |
| Đổi tên project             | Có    | Có                               | Không  | Không  |
| Xóa project                 | Có    | Không                            | Không  | Không  |
| Mời thành viên              | Có    | Có                               | Không  | Không  |
| Đổi role thành viên         | Có    | Có, trừ owner và không gán owner | Không  | Không  |
| Xóa thành viên              | Có    | Có, trừ owner                    | Không  | Không  |

Viewer khi gặp nút bị khóa sẽ thấy thông báo/tooltip cho biết chỉ có quyền xem project.

---

## 7. Lưu ý vận hành

- Project mới phải được tạo qua app hoặc API create project để owner membership được tạo đúng.
- Không commit file `.ai-log/*.jsonl`.
- Nếu reset database Supabase, chạy đủ migrations trước khi dùng feature membership.
- Với dữ liệu cũ không có membership, user có thể không thấy project cho đến khi có `project_members` tương ứng.
