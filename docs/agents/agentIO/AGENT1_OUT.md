# 🧠 AGENT 1 OUTPUT (`AGENT_1_OUT.md`)

> ✅ Chỉ bám sát USER_FLOW + PRD
> ❌ Không thêm test logic, không expected, không sáng tạo

---

## FLOW_01 – Add Transaction

### Source

* USER_FLOW – Flow 1: Thêm giao dịch 

### Steps

1. User mở app
2. System hiển thị màn hình Home với danh sách giao dịch
3. User tap nút "+"
4. System hiển thị màn hình Add Transaction
5. User chọn loại giao dịch (Income / Expense)
6. User nhập số tiền
7. User chọn category
8. User chọn ngày giờ (default current time)
9. User nhập ghi chú (optional)
10. User tap "Save"
11. System validate dữ liệu
12. Nếu hợp lệ → lưu DB
13. Điều hướng về Home
14. Danh sách và số dư được cập nhật

---

## FLOW_02 – Edit Transaction

### Source

* USER_FLOW – Flow 2: Sửa giao dịch 

### Steps

1. User mở app
2. User chọn một transaction từ Home
3. System hiển thị màn hình Detail/Edit
4. User chỉnh sửa thông tin (amount/category/date/note)
5. User tap "Save"
6. System validate dữ liệu
7. System update DB
8. Điều hướng về Home
9. Danh sách được cập nhật

---

## FLOW_03 – Delete Transaction

### Source

* USER_FLOW – Flow 3: Xóa giao dịch 

### Steps

1. User mở app
2. User chọn một transaction
3. System hiển thị màn hình Detail
4. User tap "Delete"
5. System hiển thị popup confirm
6. User chọn "Confirm"
7. System xóa transaction khỏi DB
8. Điều hướng về Home
9. Danh sách và số dư cập nhật

---

## FLOW_04 – Create Category

### Source

* USER_FLOW – Flow 5: Tạo category mới 

### Steps

1. User mở dropdown category
2. User chọn "Add new category"
3. System hiển thị màn hình tạo category
4. User nhập tên category
5. User tap "Save"
6. System validate (không trùng tên)
7. System lưu category
8. Điều hướng về màn trước
9. Category mới xuất hiện

---

## FLOW_05 – Apply Time Filter

### Source

* USER_FLOW – Flow 10: Lọc theo khoảng thời gian 

### Steps

1. User mở app
2. User mở filter
3. System hiển thị màn filter
4. User chọn start_date
5. User chọn end_date
6. User tap "Apply"
7. System query dữ liệu theo range
8. System update list và chart

---
