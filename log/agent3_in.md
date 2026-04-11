# AGENT_2_OUT.md

## Flow 1: Thêm giao dịch (Income / Expense)

### TC_F1_001: Thêm giao dịch Income thành công với đầy đủ thông tin

**Objective:** Verify user can successfully add an income transaction with all fields filled

**Steps:**
1. Mở app
2. Tap nút thêm giao dịch mới
3. Chọn loại giao dịch là Income
4. Nhập số tiền hợp lệ (ví dụ: 1000000)
5. Chọn một category từ danh sách
6. Chọn ngày giờ
7. Nhập ghi chú
8. Lưu giao dịch

**Expected Result:**
- Giao dịch được lưu thành công vào database
- Hệ thống điều hướng về màn hình Home
- Giao dịch mới xuất hiện trong danh sách
- Số dư được cập nhật chính xác (tăng theo số tiền Income)

---

### TC_F1_002: Thêm giao dịch Expense thành công với thông tin bắt buộc

**Objective:** Verify user can add an expense transaction with only required fields

**Steps:**
1. Mở app
2. Tap nút thêm giao dịch mới
3. Chọn loại giao dịch là Expense
4. Nhập số tiền hợp lệ (ví dụ: 500000)
5. Chọn một category từ danh sách
6. Giữ nguyên ngày giờ mặc định (thời gian hiện tại)
7. Không nhập ghi chú
8. Lưu giao dịch

**Expected Result:**
- Giao dịch được lưu thành công
- Ngày giờ được lưu là thời gian hiện tại
- Ghi chú để trống
- Số dư giảm theo số tiền Expense

---

### TC_F1_003: Thêm giao dịch với số tiền = 0

**Objective:** Verify system validation when amount is zero

**Steps:**
1. Mở app
2. Tap nút thêm giao dịch mới
3. Chọn loại giao dịch (Income hoặc Expense)
4. Nhập số tiền = 0
5. Chọn category
6. Lưu giao dịch

**Expected Result:**
- Hệ thống hiển thị thông báo lỗi validation
- Giao dịch không được lưu
- User vẫn ở màn hình Add Transaction

---

### TC_F1_004: Thêm giao dịch với số tiền âm

**Objective:** Verify system validation when amount is negative

**Steps:**
1. Mở app
2. Tap nút thêm giao dịch mới
3. Chọn loại giao dịch
4. Nhập số tiền âm (ví dụ: -1000)
5. Chọn category
6. Lưu giao dịch

**Expected Result:**
- Hệ thống hiển thị thông báo lỗi validation
- Giao dịch không được lưu

---

### TC_F1_005: Thêm giao dịch không chọn category

**Objective:** Verify system validation when category is not selected

**Steps:**
1. Mở app
2. Tap nút thêm giao dịch mới
3. Chọn loại giao dịch
4. Nhập số tiền hợp lệ
5. Không chọn category
6. Lưu giao dịch

**Expected Result:**
- Hệ thống hiển thị thông báo lỗi validation
- Giao dịch không được lưu

---

### TC_F1_006: Thêm giao dịch với số tiền rất lớn

**Objective:** Verify system handles large amount values

**Steps:**
1. Mở app
2. Tap nút thêm giao dịch mới
3. Chọn loại giao dịch
4. Nhập số tiền rất lớn (ví dụ: 999999999999)
5. Chọn category
6. Lưu giao dịch

**Expected Result:**
- Hệ thống xử lý và lưu số tiền chính xác
- Hoặc hiển thị thông báo nếu vượt quá giới hạn cho phép
- Số dư được tính toán chính xác

---

### TC_F1_007: Thêm giao dịch không chọn loại giao dịch

**Objective:** Verify system validation when transaction type is not selected

**Steps:**
1. Mở app
2. Tap nút thêm giao dịch mới
3. Không chọn loại giao dịch (Income/Expense)
4. Nhập số tiền hợp lệ
5. Chọn category
6. Lưu giao dịch

**Expected Result:**
- Hệ thống hiển thị thông báo lỗi validation
- Giao dịch không được lưu

---

### TC_F1_008: Thêm giao dịch với ngày trong quá khứ

**Objective:** Verify user can add transaction with past date

**Steps:**
1. Mở app
2. Tap nút thêm giao dịch mới
3. Chọn loại giao dịch
4. Nhập số tiền hợp lệ
5. Chọn category
6. Chọn ngày trong quá khứ (ví dụ: 1 tuần trước)
7. Lưu giao dịch

**Expected Result:**
- Giao dịch được lưu thành công với ngày đã chọn
- Giao dịch xuất hiện đúng vị trí theo thứ tự thời gian trong danh sách

---

### TC_F1_009: Thêm giao dịch với ngày trong tương lai

**Objective:** Verify system behavior when selecting future date

**Steps:**
1. Mở app
2. Tap nút thêm giao dịch mới
3. Chọn loại giao dịch
4. Nhập số tiền hợp lệ
5. Chọn category
6. Chọn ngày trong tương lai
7. Lưu giao dịch

**Expected Result:**
- Hệ thống cho phép lưu hoặc hiển thị cảnh báo tùy business rule
- Nếu cho phép: giao dịch được lưu với ngày tương lai

---

## Flow 2: Sửa giao dịch

### TC_F2_001: Sửa số tiền của giao dịch thành công

**Objective:** Verify user can successfully edit transaction amount

**Steps:**
1. Mở app
2. Chọn một giao dịch từ danh sách
3. Thay đổi số tiền thành giá trị hợp lệ khác
4. Lưu thay đổi

**Expected Result:**
- Giao dịch được cập nhật với số tiền mới
- Số dư được tính toán lại chính xác
- Danh sách giao dịch hiển thị số tiền mới

---

### TC_F2_002: Sửa category của giao dịch

**Objective:** Verify user can change transaction category

**Steps:**
1. Mở app
2. Chọn một giao dịch từ danh sách
3. Thay đổi category sang category khác
4. Lưu thay đổi

**Expected Result:**
- Giao dịch được cập nhật với category mới
- Biểu đồ thống kê được cập nhật theo category mới

---

### TC_F2_003: Sửa ngày của giao dịch

**Objective:** Verify user can change transaction date

**Steps:**
1. Mở app
2. Chọn một giao dịch từ danh sách
3. Thay đổi ngày thành ngày khác
4. Lưu thay đổi

**Expected Result:**
- Giao dịch được cập nhật với ngày mới
- Giao dịch được sắp xếp lại trong danh sách theo thứ tự thời gian

---

### TC_F2_004: Sửa ghi chú của giao dịch

**Objective:** Verify user can edit transaction note

**Steps:**
1. Mở app
2. Chọn một giao dịch từ danh sách
3. Thay đổi nội dung ghi chú
4. Lưu thay đổi

**Expected Result:**
- Giao dịch được cập nhật với ghi chú mới
- Ghi chú mới hiển thị trong chi tiết giao dịch

---

### TC_F2_005: Sửa giao dịch với số tiền không hợp lệ

**Objective:** Verify validation when editing with invalid amount

**Steps:**
1. Mở app
2. Chọn một giao dịch từ danh sách
3. Thay đổi số tiền thành giá trị không hợp lệ (0 hoặc âm)
4. Lưu thay đổi

**Expected Result:**
- Hệ thống hiển thị thông báo lỗi validation
- Giao dịch không được cập nhật
- Giá trị cũ được giữ nguyên

---

### TC_F2_006: Sửa nhiều trường cùng lúc

**Objective:** Verify user can edit multiple fields simultaneously

**Steps:**
1. Mở app
2. Chọn một giao dịch từ danh sách
3. Thay đổi số tiền, category, ngày và ghi chú
4. Lưu thay đổi

**Expected Result:**
- Tất cả các trường được cập nhật chính xác
- Số dư được tính toán lại đúng
- Giao dịch hiển thị đúng vị trí trong danh sách

---

### TC_F2_007: Hủy sửa giao dịch

**Objective:** Verify changes are not saved when user cancels edit

**Steps:**
1. Mở app
2. Chọn một giao dịch từ danh sách
3. Thay đổi một số thông tin
4. Hủy thao tác (back hoặc cancel)

**Expected Result:**
- Thay đổi không được lưu
- Giao dịch giữ nguyên thông tin ban đầu
- Hệ thống quay về màn hình Home

---

## Flow 3: Xóa giao dịch

### TC_F3_001: Xóa giao dịch thành công

**Objective:** Verify user can successfully delete a transaction

**Steps:**
1. Mở app
2. Chọn một giao dịch từ danh sách
3. Tap nút Delete
4. Xác nhận xóa trong popup

**Expected Result:**
- Giao dịch bị xóa khỏi database
- Giao dịch không còn xuất hiện trong danh sách
- Số dư được cập nhật chính xác
- Hệ thống quay về màn hình Home

---

### TC_F3_002: Hủy xóa giao dịch

**Objective:** Verify transaction is not deleted when user cancels

**Steps:**
1. Mở app
2. Chọn một giao dịch từ danh sách
3. Tap nút Delete
4. Chọn Cancel trong popup xác nhận

**Expected Result:**
- Giao dịch không bị xóa
- Giao dịch vẫn hiển thị trong danh sách
- Số dư không thay đổi

---

### TC_F3_003: Xóa giao dịch Income và kiểm tra số dư

**Objective:** Verify balance is correctly updated when deleting income transaction

**Steps:**
1. Mở app
2. Ghi nhận số dư hiện tại
3. Chọn một giao dịch Income
4. Xóa giao dịch và xác nhận

**Expected Result:**
- Số dư giảm đi đúng bằng số tiền của giao dịch Income đã xóa

---

### TC_F3_004: Xóa giao dịch Expense và kiểm tra số dư

**Objective:** Verify balance is correctly updated when deleting expense transaction

**Steps:**
1. Mở app
2. Ghi nhận số dư hiện tại
3. Chọn một giao dịch Expense
4. Xóa giao dịch và xác nhận

**Expected Result:**
- Số dư tăng lên đúng bằng số tiền của giao dịch Expense đã xóa

---

### TC_F3_005: Xóa giao dịch và kiểm tra biểu đồ

**Objective:** Verify charts are updated after deleting transaction

**Steps:**
1. Mở app
2. Xóa một giao dịch
3. Navigate tới màn hình Statistics

**Expected Result:**
- Biểu đồ được cập nhật, không còn hiển thị giao dịch đã xóa
- Tỷ lệ phần trăm trong Pie Chart được tính toán lại

---

## Flow 4: Xem danh mục mặc định

### TC_F4_001: Hiển thị danh sách category mặc định

**Objective:** Verify default categories are displayed correctly

**Steps:**
1. Mở app
2. Vào màn hình Add Transaction
3. Tap dropdown category

**Expected Result:**
- Hệ thống hiển thị danh sách category mặc định
- Các category như Food, Travel, Shopping xuất hiện trong danh sách

---

### TC_F4_002: Kiểm tra category mặc định cho Income

**Objective:** Verify appropriate categories are shown for income transactions

**Steps:**
1. Mở app
2. Vào màn hình Add Transaction
3. Chọn loại giao dịch là Income
4. Tap dropdown category

**Expected Result:**
- Hệ thống hiển thị các category phù hợp với Income (nếu có phân biệt)

---

### TC_F4_003: Kiểm tra category mặc định cho Expense

**Objective:** Verify appropriate categories are shown for expense transactions

**Steps:**
1. Mở app
2. Vào màn hình Add Transaction
3. Chọn loại giao dịch là Expense
4. Tap dropdown category

**Expected Result:**
- Hệ thống hiển thị các category phù hợp với Expense (nếu có phân biệt)

---

## Flow 5: Tạo category mới

### TC_F5_001: Tạo category mới thành công

**Objective:** Verify user can create a new category

**Steps:**
1. Vào màn hình Add Transaction
2. Tap dropdown category
3. Chọn "Add new category"
4. Nhập tên category hợp lệ (ví dụ: "Healthcare")
5. Lưu category

**Expected Result:**
- Category mới được lưu vào database
- Category mới xuất hiện trong dropdown
- User có thể chọn category mới cho giao dịch

---

### TC_F5_002: Tạo category với tên trùng lặp

**Objective:** Verify validation when creating duplicate category name

**Steps:**
1. Vào màn hình Add Transaction
2. Tap dropdown category
3. Chọn "Add new category"
4. Nhập tên category đã tồn tại (ví dụ: "Food")
5. Lưu category

**Expected Result:**
- Hệ thống hiển thị thông báo lỗi validation
- Category không được tạo
- User vẫn ở màn hình tạo category

---

### TC_F5_003: Tạo category với tên rỗng

**Objective:** Verify validation when category name is empty

**Steps:**
1. Vào màn hình Add Transaction
2. Tap dropdown category
3. Chọn "Add new category"
4. Không nhập tên category
5. Lưu category

**Expected Result:**
- Hệ thống hiển thị thông báo lỗi validation
- Category không được tạo

---

### TC_F5_004: Tạo category với tên chỉ chứa khoảng trắng

**Objective:** Verify validation when category name contains only spaces

**Steps:**
1. Vào màn hình Add Transaction
2. Tap dropdown category
3. Chọn "Add new category"
4. Nhập tên category chỉ chứa khoảng trắng
5. Lưu category

**Expected Result:**
- Hệ thống hiển thị thông báo lỗi validation
- Category không được tạo

---

### TC_F5_005: Tạo category với tên rất dài

**Objective:** Verify system handles long category names

**Steps:**
1. Vào màn hình Add Transaction
2. Tap dropdown category
3. Chọn "Add new category"
4. Nhập tên category rất dài (ví dụ: 100 ký tự)
5. Lưu category

**Expected Result:**
- Hệ thống chấp nhận hoặc giới hạn độ dài tên category
- Nếu chấp nhận: category được lưu và hiển thị đầy đủ hoặc rút gọn trong UI

---

### TC_F5_006: Hủy tạo category mới

**Objective:** Verify category is not created when user cancels

**Steps:**
1. Vào màn hình Add Transaction
2. Tap dropdown category
3. Chọn "Add new category"
4. Nhập tên category
5. Hủy thao tác (back hoặc cancel)

**Expected Result:**
- Category không được tạo
- Hệ thống quay về màn hình trước
- Dropdown category không có category mới

---

## Flow 6: Gán category cho giao dịch

### TC_F6_001: Gán category cho giao dịch mới

**Objective:** Verify user can assign category to new transaction

**Steps:**
1. Mở màn hình Add Transaction
2. Tap dropdown category
3. Chọn một category
4. Hoàn thành các trường khác
5. Lưu giao dịch

**Expected Result:**
- Giao dịch được lưu với category đã chọn
- Category hiển thị chính xác trong danh sách giao dịch

---

### TC_F6_002: Thay đổi category đã chọn trước khi lưu

**Objective:** Verify user can change selected category before saving

**Steps:**
1. Mở màn hình Add Transaction
2. Chọn category A
3. Thay đổi sang category B
4. Lưu giao dịch

**Expected Result:**
- Giao dịch được lưu với category B (category cuối cùng được chọn)

---

### TC_F6_003: Gán category cho giao dịch đang sửa

**Objective:** Verify user can change category when editing transaction

**Steps:**
1. Mở màn hình Edit Transaction
2. Thay đổi category sang category khác
3. Lưu giao dịch

**Expected Result:**
- Giao dịch được cập nhật với category mới
- Biểu đồ thống kê phản ánh thay đổi category

---

## Flow 7: Xem Pie Chart

### TC_F7_001: Hiển thị Pie Chart với dữ liệu

**Objective:** Verify Pie Chart displays correctly with transaction data

**Steps:**
1. Mở app (đảm bảo có dữ liệu giao dịch)
2. Navigate tới tab Statistics
3. Xem Pie Chart

**Expected Result:**
- Pie Chart được render thành công
- Mỗi category hiển thị với tỷ lệ phần trăm chính xác
- Màu sắc phân biệt rõ ràng giữa các category

---

### TC_F7_002: Hiển thị Pie Chart khi không có dữ liệu

**Objective:** Verify Pie Chart behavior when no transactions exist

**Steps:**
1. Mở app (đảm bảo không có giao dịch nào)
2. Navigate tới tab Statistics

**Expected Result:**
- Hệ thống hiển thị thông báo "No data" hoặc Pie Chart trống
- Không có lỗi hiển thị

---

### TC_F7_003: Kiểm tra tính toán tỷ lệ phần trăm trong Pie Chart

**Objective:** Verify percentage calculation accuracy in Pie Chart

**Steps:**
1. Tạo các giao dịch với số tiền cụ thể cho các category khác nhau
2. Navigate tới tab Statistics
3. Xem Pie Chart

**Expected Result:**
- Tỷ lệ phần trăm của mỗi category được tính toán chính xác
- Tổng tỷ lệ phần trăm = 100%

---

### TC_F7_004: Hiển thị Pie Chart với một category duy nhất

**Objective:** Verify Pie Chart displays correctly with single category

**Steps:**
1. Tạo nhiều giao dịch nhưng tất cả cùng một category
2. Navigate tới tab Statistics

**Expected Result:**
- Pie Chart hiển thị 100% cho category duy nhất đó

---

## Flow 8: Xem Bar Chart

### TC_F8_001: Hiển thị Bar Chart với dữ liệu theo thời gian

**Objective:** Verify Bar Chart displays correctly with time-based data

**Steps:**
1. Mở app (đảm bảo có dữ liệu giao dịch)
2. Navigate tới tab Statistics
3. Chọn Bar Chart

**Expected Result:**
- Bar Chart được render thành công
- Dữ liệu được aggregate theo thời gian (ngày/tuần/tháng)
- Trục X hiển thị thời gian, trục Y hiển thị số tiền

---

### TC_F8_002: Hiển thị Bar Chart khi không có dữ liệu

**Objective:** Verify Bar Chart behavior when no transactions exist

**Steps:**
1. Mở app (đảm bảo không có giao dịch nào)
2. Navigate tới tab Statistics
3. Chọn Bar Chart

**Expected Result:**
- Hệ thống hiển thị thông báo "No data" hoặc Bar Chart trống
- Không có lỗi hiển thị

---

### TC_F8_003: Kiểm tra aggregation dữ liệu trong Bar Chart

**Objective:** Verify data aggregation accuracy in Bar Chart

**Steps:**
1. Tạo nhiều giao dịch trong cùng một khoảng thời gian
2. Navigate tới tab Statistics
3. Chọn Bar Chart

**Expected Result:**
- Các giao dịch trong cùng khoảng thời gian được tổng hợp chính xác
- Chiều cao của bar phản ánh đúng tổng số tiền

---

## Flow 9: Toggle chart type

### TC_F9_001: Chuyển đổi từ Pie Chart sang Bar Chart

**Objective:** Verify user can switch from Pie Chart to Bar Chart

**Steps:**
1. Navigate tới tab Statistics (mặc định hiển thị Pie Chart)
2. Sử dụng toggle để chuyển sang Bar Chart

**Expected Result:**
- UI chuyển đổi sang hiển thị Bar Chart
- Dữ liệu được render lại theo định dạng Bar Chart

---

### TC_F9_002: Chuyển đổi từ Bar Chart sang Pie Chart

**Objective:** Verify user can switch from Bar Chart to Pie Chart

**Steps:**
1. Navigate tới tab Statistics
2. Chọn Bar Chart
3. Sử dụng toggle để chuyển về Pie Chart

**Expected Result:**
- UI chuyển đổi sang hiển thị Pie Chart
- Dữ liệu được render lại theo định dạng Pie Chart

---

### TC_F9_003: Toggle nhiều lần liên tiếp

**Objective:** Verify system stability when toggling chart type multiple times

**Steps:**
1. Navigate tới tab Statistics
2. Toggle giữa Pie Chart và Bar Chart nhiều lần liên tiếp

**Expected Result:**
- Hệ thống chuyển đổi mượt mà không có lỗi
- Dữ liệu hiển thị chính xác sau mỗi lần toggle

---

## Flow 10: Lọc theo khoảng thời gian

### TC_F10_001: Lọc dữ liệu theo khoảng thời gian hợp lệ

**Objective:** Verify user can filter transactions by date range

**Steps:**
1. Mở app
2. Tap icon filter
3. Chọn start_date (ví dụ: 01/01/2026)
4. Chọn end_date (ví dụ: 31/01/2026)
5. Apply filter

**Expected Result:**
- Hệ thống query dữ liệu trong khoảng thời gian đã chọn
- Danh sách giao dịch chỉ hiển thị các giao dịch trong khoảng thời gian
- Biểu đồ được cập nhật theo dữ liệu đã lọc

---

### TC_F10_002: Lọc với start_date sau end_date

**Objective:** Verify validation when start date is after end date

**Steps:**
1. Mở app
2. Tap icon filter
3. Chọn start_date sau end_date (ví dụ: start = 31/01/2026, end = 01/01/2026)
4. Apply filter

**Expected Result:**
- Hệ thống hiển thị thông báo lỗi validation
- Filter không được áp dụng

---

### TC_F10_003: Lọc với start_date = end_date

**Objective:** Verify filtering works when start and end dates are the same

**Steps:**
1. Mở app
2. Tap icon filter
3. Chọn start_date = end_date (ví dụ: 15/01/2026)
4. Apply filter

**Expected Result:**
- Hệ thống hiển thị các giao dịch trong ngày đã chọn
- Nếu không có giao dịch: hiển thị danh sách trống

---

### TC_F10_004: Lọc khoảng thời gian không có dữ liệu

**Objective:** Verify system behavior when filtering date range with no transactions

**Steps:**
1. Mở app
2. Tap icon filter
3. Chọn khoảng thời gian không có giao dịch nào
4. Apply filter

**Expected Result:**
- Danh sách giao dịch trống
- Biểu đồ hiển thị "No data"
- Không có lỗi hiển thị

---

### TC_F10_005: Hủy filter

**Objective:** Verify user can cancel filter without applying

**Steps:**
1. Mở app
2. Tap icon filter
3. Chọn start_date và end_date
4. Hủy thao tác (back hoặc cancel)

**Expected Result:**
- Filter không được áp dụng
- Danh sách và biểu đồ giữ nguyên trạng thái trước đó

---

### TC_F10_006: Lọc khoảng thời gian rất dài

**Objective:** Verify system handles filtering large date ranges

**Steps:**
1. Mở app
2. Tap icon filter
3. Chọn khoảng thời gian rất dài (ví dụ: 1 năm)
4. Apply filter

**Expected Result:**
- Hệ thống query và hiển thị dữ liệu thành công
- Performance vẫn chấp nhận được

---

## Flow 11: Quick filter

### TC_F11_001: Áp dụng quick filter "Today"

**Objective:** Verify "Today" quick filter works correctly

**Steps:**
1. Mở app
2. Tap quick filter "Today"

**Expected Result:**
- Hệ thống hiển thị các giao dịch trong ngày hôm nay
- Biểu đồ được cập nhật theo dữ liệu ngày hôm nay

---

### TC_F11_002: Áp dụng quick filter "This Week"

**Objective:** Verify "This Week" quick filter works correctly

**Steps:**
1. Mở app
2. Tap quick filter "This Week"

**Expected Result:**
- Hệ thống hiển thị các giao dịch trong tuần hiện tại
- Khoảng thời gian được map chính xác (từ đầu tuần đến cuối tuần)

---

### TC_F11_003: Áp dụng quick filter "This Month"

**Objective:** Verify "This Month" quick filter works correctly

**Steps:**
1. Mở app
2. Tap quick filter "This Month"

**Expected Result:**
- Hệ thống hiển thị các giao dịch trong tháng hiện tại
- Khoảng thời gian được map chính xác (từ ngày 1 đến ngày cuối tháng)

---

### TC_F11_004: Chuyển đổi giữa các quick filter

**Objective:** Verify user can switch between different quick filters

**Steps:**
1. Mở app
2. Tap quick filter "Today"
3. Tap quick filter "This Week"
4. Tap quick filter "This Month"

**Expected Result:**
- Mỗi lần chuyển đổi, dữ liệu được cập nhật chính xác theo filter mới
- Không có lỗi hiển thị

---

### TC_F11_005: Quick filter khi không có dữ liệ

---

# UI_DESCRIPTION

# UI DESCRIPTION (Expense Tracker)

## BIG FEATURE 1: Quản lý giao dịch

### FEATURE 1: Thêm giao dịch (Income / Expense)

**Màn hình Home**:

* Header: hiển thị tổng số dư (Balance)
* Danh sách transaction (list dạng vertical)
* Floating Action Button (FAB) "+" ở góc dưới phải

**Màn hình Add Transaction**:

* Toggle chọn loại: Income / Expense (segmented control)
* Input field: Amount (numeric keyboard)
* Dropdown: Category
* Date picker: chọn ngày giờ
* Input: Note (optional)
* Button "Save" (primary)
* Button "Cancel" hoặc back icon

---

### FEATURE 2: Sửa giao dịch

**Màn hình Detail/Edit Transaction**:

* Hiển thị thông tin transaction hiện tại
* Các field editable giống màn Add:

  * Amount
  * Category
  * Date
  * Note
* Button "Save"
* Button "Delete" (secondary, màu cảnh báo)

---

### FEATURE 3: Xóa giao dịch

**Popup Confirm Delete**:

* Title: "Delete Transaction"
* Message: "Are you sure you want to delete?"
* Button "Cancel"
* Button "Confirm" (highlight, màu đỏ)

---

## BIG FEATURE 2: Phân loại giao dịch

### FEATURE 1: Danh mục mặc định

**Dropdown Category**:

* List dạng bottom sheet hoặc dropdown
* Hiển thị các category mặc định:

  * Food
  * Travel
  * Shopping
* Mỗi item có icon + tên

---

### FEATURE 2: Tạo category mới

**Màn hình Add Category**:

* Input: Category Name
* Button "Save"
* Button "Cancel"
* Validation message nếu trùng tên

---

### FEATURE 3: Gán category cho giao dịch

**Dropdown Category Selection**:

* Highlight category đang chọn
* Tap để select
* Sau khi chọn → đóng dropdown

---

## BIG FEATURE 3: Biểu đồ thống kê

### FEATURE 1: Pie Chart

**Màn hình Statistics**:

* Tab hoặc navigation title: "Statistics"
* Chart area (center): Pie Chart
* Legend: list category + màu + %
* Có thể tap từng slice để highlight

---

### FEATURE 2: Bar Chart

**Màn hình Statistics (Bar mode)**:

* Chart area: Bar Chart
* Trục X: thời gian (day/week/month)
* Trục Y: số tiền
* Có tooltip khi tap vào bar

---

### FEATURE 3: Toggle chart type

**UI Toggle**:

* Segmented control hoặc switch (Pie / Bar)
* Vị trí: phía trên chart
* Khi toggle → chart area update animation

---

## BIG FEATURE 4: Lọc theo thời gian

### FEATURE 1: Lọc theo khoảng thời gian

**Filter Panel / Screen**:

* Date picker: Start Date
* Date picker: End Date
* Button "Apply"
* Button "Reset"

---

### FEATURE 2: Quick filter

**Quick Filter Bar**:

* Các button dạng chip:

  * Today
  * This Week
  * This Month
* Selected state có highlight

---

### FEATURE 3: Persist filter

**Behavior UI**:

* Khi mở lại app:

  * Filter trước đó vẫn được highlight
  * List và chart hiển thị theo filter
* Không có UI riêng, chỉ là trạng thái được giữ lại
