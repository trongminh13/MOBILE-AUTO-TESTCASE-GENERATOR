# AGENT_1_OUT.md

## Flow 1: Thêm giao dịch (Income / Expense)

**Source:** Quản lý giao dịch > Thêm giao dịch

**Steps:**

1. User mở app
2. System hiển thị màn hình Home với danh sách giao dịch
3. User tap nút "+"
4. System hiển thị màn hình Add Transaction
5. User chọn loại giao dịch (Income hoặc Expense)
6. User nhập số tiền
7. User chọn category
8. User chọn ngày giờ (mặc định là thời gian hiện tại)
9. User nhập ghi chú (tùy chọn)
10. User tap "Save"
11. System validate dữ liệu đầu vào
12. System lưu giao dịch vào database nếu dữ liệu hợp lệ
13. System điều hướng về màn hình Home
14. System cập nhật danh sách giao dịch và số dư

---

## Flow 2: Sửa giao dịch

**Source:** Quản lý giao dịch > Sửa giao dịch

**Steps:**

1. User mở app
2. User tap vào một giao dịch trong danh sách tại màn hình Home
3. System hiển thị màn hình Detail/Edit với thông tin giao dịch
4. User chỉnh sửa thông tin (số tiền, category, ngày, ghi chú)
5. User tap "Save"
6. System validate dữ liệu đầu vào
7. System cập nhật giao dịch trong database
8. System điều hướng về màn hình Home
9. System cập nhật danh sách giao dịch

---

## Flow 3: Xóa giao dịch

**Source:** Quản lý giao dịch > Xóa giao dịch

**Steps:**

1. User mở app
2. User tap vào một giao dịch trong danh sách tại màn hình Home
3. System hiển thị màn hình Detail
4. User tap "Delete"
5. System hiển thị popup xác nhận
6. User chọn "Confirm"
7. System xóa giao dịch khỏi database
8. System điều hướng về màn hình Home
9. System cập nhật danh sách giao dịch và số dư

---

## Flow 4: Xem danh mục mặc định

**Source:** Phân loại giao dịch > Danh mục mặc định

**Steps:**

1. User mở app
2. User vào màn hình Add/Edit Transaction
3. User tap dropdown category
4. System hiển thị danh sách category mặc định (Food, Travel, Shopping...)

---

## Flow 5: Tạo category mới

**Source:** Phân loại giao dịch > Tạo danh mục mới

**Steps:**

1. User vào màn hình Add/Edit Transaction
2. User tap dropdown category
3. User chọn "Add new category"
4. System hiển thị màn hình tạo category
5. User nhập tên category
6. User tap "Save"
7. System validate tên category (không trùng tên)
8. System lưu category vào database
9. System điều hướng về màn hình trước
10. System hiển thị category mới trong dropdown

---

## Flow 6: Gán category cho giao dịch

**Source:** Phân loại giao dịch > Gán category cho giao dịch

**Steps:**

1. User mở màn hình Add/Edit Transaction
2. User tap dropdown category
3. User chọn một category
4. System gán category vào giao dịch
5. User tiếp tục lưu giao dịch

---

## Flow 7: Xem Pie Chart

**Source:** Biểu đồ thống kê > Pie Chart

**Steps:**

1. User mở app
2. User navigate tới tab "Statistics"
3. System load dữ liệu giao dịch
4. System group dữ liệu theo category
5. System render Pie Chart
6. User xem biểu đồ

---

## Flow 8: Xem Bar Chart

**Source:** Biểu đồ thống kê > Bar Chart

**Steps:**

1. User ở màn hình Statistics
2. User tap chọn "Bar Chart"
3. System aggregate dữ liệu theo thời gian
4. System render Bar Chart
5. User xem biểu đồ

---

## Flow 9: Toggle chart type

**Source:** Biểu đồ thống kê > Toggle chart type

**Steps:**

1. User ở màn hình Statistics
2. User sử dụng toggle để chuyển đổi giữa Pie và Bar
3. System chuyển đổi loại chart
4. System cập nhật UI theo loại chart được chọn

---

## Flow 10: Lọc theo khoảng thời gian

**Source:** Lọc theo thời gian > Lọc theo khoảng thời gian

**Steps:**

1. User mở app
2. User tap icon filter
3. System hiển thị màn hình filter
4. User chọn start_date
5. User chọn end_date
6. User tap "Apply"
7. System query dữ liệu theo khoảng thời gian
8. System cập nhật danh sách và biểu đồ

---

## Flow 11: Quick filter

**Source:** Lọc theo thời gian > Quick filter

**Steps:**

1. User mở app
2. User tap các option nhanh (Today, This Week, This Month)
3. System map option sang khoảng thời gian tương ứng
4. System query dữ liệu theo khoảng thời gian
5. System cập nhật danh sách và biểu đồ

---

## Flow 12: Persist filter

**Source:** Lọc theo thời gian > Persist filter

**Steps:**

1. User áp dụng một filter
2. System lưu trạng thái filter vào local storage
3. User đóng app
4. User mở lại app
5. System load filter đã lưu từ local storage
6. System hiển thị dữ liệu theo filter trước đó