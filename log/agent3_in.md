```json
{
  "scenarios": [
    {
      "id": "TC_TXN_001",
      "name": "Thêm giao dịch thu nhập thành công với đầy đủ thông tin",
      "priority": "High",
      "type": "Functional",
      "preconditions": [
        "Ứng dụng đã được cài đặt và mở",
        "Có ít nhất một category mặc định trong hệ thống"
      ],
      "steps": [
        {
          "id": "1",
          "action": "Mở ứng dụng và xác nhận màn hình Home hiển thị",
          "expected_result": "Màn hình Home hiển thị danh sách giao dịch hiện tại"
        },
        {
          "id": "2",
          "action": "Tap nút \"+\"",
          "expected_result": "Màn hình Add Transaction hiển thị với các trường nhập liệu"
        },
        {
          "id": "3",
          "action": "Chọn loại giao dịch \"Income\"",
          "expected_result": "Loại giao dịch Income được chọn"
        },
        {
          "id": "4",
          "action": "Nhập số tiền 500000",
          "expected_result": "Số tiền 500000 hiển thị trong trường amount"
        },
        {
          "id": "5",
          "action": "Chọn category \"Salary\" từ dropdown",
          "expected_result": "Category \"Salary\" được gán"
        },
        {
          "id": "6",
          "action": "Giữ nguyên ngày giờ mặc định (current time)",
          "expected_result": "Ngày giờ hiện tại hiển thị"
        },
        {
          "id": "7",
          "action": "Nhập ghi chú \"Lương tháng 4\"",
          "expected_result": "Ghi chú được nhập vào trường note"
        },
        {
          "id": "8",
          "action": "Tap nút \"Save\"",
          "expected_result": "Hệ thống lưu giao dịch và điều hướng về Home"
        },
        {
          "id": "9",
          "action": "Kiểm tra danh sách giao dịch và số dư",
          "expected_result": "Giao dịch mới xuất hiện trong danh sách, số dư tăng 500000"
        }
      ],
      "test_data": {
        "transaction_type": "Income",
        "amount": "500000",
        "category": "Salary",
        "date": "current_time",
        "note": "Lương tháng 4"
      },
      "expected_outcome": "Giao dịch thu nhập được tạo thành công, hiển thị trong danh sách và số dư được cập nhật chính xác"
    },
    {
      "id": "TC_TXN_002",
      "name": "Thêm giao dịch thất bại khi không nhập số tiền",
      "priority": "High",
      "type": "Functional",
      "preconditions": [
        "Ứng dụng đã được cài đặt và mở",
        "Màn hình Add Transaction đang hiển thị"
      ],
      "steps": [
        {
          "id": "1",
          "action": "Chọn loại giao dịch \"Expense\"",
          "expected_result": "Loại giao dịch Expense được chọn"
        },
        {
          "id": "2",
          "action": "Bỏ qua trường số tiền (để trống)",
          "expected_result": "Trường amount vẫn trống"
        },
        {
          "id": "3",
          "action": "Chọn category \"Food\"",
          "expected_result": "Category \"Food\" được gán"
        },
        {
          "id": "4",
          "action": "Tap nút \"Save\"",
          "expected_result": "Hệ thống hiển thị thông báo lỗi \"Vui lòng nhập số tiền\" hoặc tương tự"
        },
        {
          "id": "5",
          "action": "Kiểm tra giao dịch không được lưu",
          "expected_result": "Vẫn ở màn hình Add Transaction, không có giao dịch mới trong DB"
        }
      ],
      "test_data": {
        "transaction_type": "Expense",
        "amount": "",
        "category": "Food"
      },
      "expected_outcome": "Hệ thống từ chối lưu giao dịch và hiển thị thông báo lỗi validation rõ ràng"
    },
    {
      "id": "TC_TXN_003",
      "name": "Sửa giao dịch thành công - thay đổi số tiền và category",
      "priority": "High",
      "type": "Functional",
      "preconditions": [
        "Đã có ít nhất một giao dịch trong hệ thống",
        "Màn hình Home đang hiển thị danh sách giao dịch"
      ],
      "steps": [
        {
          "id": "1",
          "action": "Tap vào một giao dịch có sẵn (ví dụ: Expense 200000, Food)",
          "expected_result": "Màn hình Detail/Edit hiển thị thông tin giao dịch hiện tại"
        },
        {
          "id": "2",
          "action": "Thay đổi số tiền từ 200000 thành 250000",
          "expected_result": "Số tiền mới 250000 hiển thị trong trường amount"
        },
        {
          "id": "3",
          "action": "Thay đổi category từ \"Food\" thành \"Shopping\"",
          "expected_result": "Category \"Shopping\" được chọn"
        },
        {
          "id": "4",
          "action": "Tap nút \"Save\"",
          "expected_result": "Hệ thống cập nhật giao dịch và điều hướng về Home"
        },
        {
          "id": "5",
          "action": "Kiểm tra giao dịch trong danh sách",
          "expected_result": "Giao dịch hiển thị số tiền 250000 và category \"Shopping\", số dư được cập nhật đúng"
        }
      ],
      "test_data": {
        "original_amount": "200000",
        "new_amount": "250000",
        "original_category": "Food",
        "new_category": "Shopping"
      },
      "expected_outcome": "Giao dịch được cập nhật thành công với thông tin mới, số dư phản ánh chính xác sự thay đổi"
    },
    {
      "id": "TC_TXN_004",
      "name": "Xóa giao dịch thành công sau khi xác nhận",
      "priority": "High",
      "type": "Functional",
      "preconditions": [
        "Đã có ít nhất một giao dịch trong hệ thống",
        "Màn hình Home đang hiển thị"
      ],
      "steps": [
        {
          "id": "1",
          "action": "Tap vào một giao dịch cần xóa",
          "expected_result": "Màn hình Detail hiển thị thông tin giao dịch"
        },
        {
          "id": "2",
          "action": "Tap nút \"Delete\"",
          "expected_result": "Popup xác nhận xóa hiển thị với thông báo cảnh báo"
        },
        {
          "id": "3",
          "action": "Chọn \"Confirm\" trong popup",
          "expected_result": "Hệ thống xóa giao dịch và điều hướng về Home"
        },
        {
          "id": "4",
          "action": "Kiểm tra danh sách giao dịch và số dư",
          "expected_result": "Giao dịch không còn trong danh sách, số dư được cập nhật đúng"
        }
      ],
      "test_data": {
        "transaction_to_delete": "Expense 150000, Travel"
      },
      "expected_outcome": "Giao dịch bị xóa hoàn toàn khỏi hệ thống, số dư được điều chỉnh chính xác"
    },
    {
      "id": "TC_CAT_001",
      "name": "Tạo category mới thành công với tên hợp lệ",
      "priority": "Medium",
      "type": "Functional",
      "preconditions": [
        "Đang ở màn hình Add/Edit Transaction",
        "Dropdown category đang mở"
      ],
      "steps": [
        {
          "id": "1",
          "action": "Chọn \"Add new category\" từ dropdown",
          "expected_result": "Màn hình tạo category hiển thị"
        },
        {
          "id": "2",
          "action": "Nhập tên category \"Gym Membership\"",
          "expected_result": "Tên \"Gym Membership\" hiển thị trong trường nhập"
        },
        {
          "id": "3",
          "action": "Tap nút \"Save\"",
          "expected_result": "Hệ thống lưu category và điều hướng về màn trước"
        },
        {
          "id": "4",
          "action": "Mở lại dropdown category",
          "expected_result": "Category \"Gym Membership\" xuất hiện trong danh sách"
        }
      ],
      "test_data": {
        "category_name": "Gym Membership"
      },
      "expected_outcome": "Category mới được tạo thành công và có thể sử dụng cho các giao dịch"
    },
    {
      "id": "TC_CAT_002",
      "name": "Tạo category thất bại khi tên bị trùng",
      "priority": "Medium",
      "type": "Functional",
      "preconditions": [
        "Đã có category \"Food\" trong hệ thống",
        "Màn hình tạo category đang hiển thị"
      ],
      "steps": [
        {
          "id": "1",
          "action": "Nhập tên category \"Food\" (đã tồn tại)",
          "expected_result": "Tên \"Food\" hiển thị trong trường nhập"
        },
        {
          "id": "2",
          "action": "Tap nút \"Save\"",
          "expected_result": "Hệ thống hiển thị thông báo lỗi \"Tên category đã tồn tại\" hoặc tương tự"
        },
        {
          "id": "3",
          "action": "Kiểm tra category không được tạo",
          "expected_result": "Vẫn ở màn hình tạo category, không có category trùng lặp trong DB"
        }
      ],
      "test_data": {
        "category_name": "Food",
        "existing_category": "Food"
      },
      "expected_outcome": "Hệ thống từ chối tạo category trùng tên và hiển thị thông báo lỗi rõ ràng"
    },
    {
      "id": "TC_CHART_001",
      "name": "Xem Pie Chart hiển thị đúng phân bổ theo category",
      "priority": "Medium",
      "type": "Functional",
      "preconditions": [
        "Đã có ít nhất 3 giao dịch thuộc các category khác nhau",
        "Ứng dụng đang mở"
      ],
      "steps": [
        {
          "id": "1",
          "action": "Navigate tới tab \"Statistics\"",
          "expected_result": "Màn hình Statistics hiển thị"
        },
        {
          "id": "2",
          "action": "Chờ hệ thống load dữ liệu",
          "expected_result": "Pie Chart được render với các phần tương ứng với category"
        },
        {
          "id": "3",
          "action": "Kiểm tra tỷ lệ phần trăm của từng category",
          "expected_result": "Tỷ lệ phần trăm hiển thị chính xác theo tổng số tiền của mỗi category"
        }
      ],
      "test_data": {
        "transactions": [
          {"category": "Food", "amount": "300000"},
          {"category": "Travel", "amount": "500000"},
          {"category": "Shopping", "amount": "200000"}
        ]
      },
      "expected_outcome": "Pie Chart hiển thị chính xác phân bổ chi tiêu theo category với tỷ lệ đúng"
    },
    {
      "id": "TC_CHART_002",
      "name": "Toggle giữa Pie Chart và Bar Chart thành công",
      "priority": "Low",
      "type": "UI",
      "preconditions": [
        "Đang ở màn hình Statistics",
        "Pie Chart đang hiển thị"
      ],
      "steps": [
        {
          "id": "1",
          "action": "Tap toggle để chuyển sang \"Bar Chart\"",
          "expected_result": "Bar Chart được render thay thế Pie Chart"
        },
        {
          "id": "2",
          "action": "Kiểm tra dữ liệu hiển thị trên Bar Chart",
          "expected_result": "Bar Chart hiển thị dữ liệu aggregate theo thời gian"
        },
        {
          "id": "3",
          "action": "Tap toggle để chuyển lại \"Pie Chart\"",
          "expected_result": "Pie Chart được render lại"
        }
      ],
      "test_data": {},
      "expected_outcome": "Người dùng có thể chuyển đổi linh hoạt giữa hai loại biểu đồ mà không mất dữ liệu"
    },
    {
      "id": "TC_FILTER_001",
      "name": "Lọc giao dịch theo khoảng thời gian tùy chỉnh thành công",
      "priority": "High",
      "type": "Functional",
      "preconditions": [
        "Đã có giao dịch trong nhiều ngày khác nhau",
        "Màn hình Home đang hiển thị"
      ],
      "steps": [
        {
          "id": "1",
          "action": "Tap icon filter",
          "expected_result": "Màn hình filter hiển thị với các tùy chọn"
        },
        {
          "id": "2",
          "action": "Chọn start_date là \"2026-04-01\"",
          "expected_result": "Ngày bắt đầu được chọn là 01/04/2026"
        },
        {
          "id": "3",
          "action": "Chọn end_date là \"2026-04-15\"",
          "expected_result": "Ngày kết thúc được chọn là 15/04/2026"
        },
        {
          "id": "4",
          "action": "Tap nút \"Apply\"",
          "expected_result": "Hệ thống query dữ liệu trong khoảng thời gian đã chọn"
        },
        {
          "id": "5",
          "action": "Kiểm tra danh sách giao dịch và biểu đồ",
          "expected_result": "Chỉ hiển thị giao dịch từ 01/04 đến 15/04, biểu đồ cập nhật tương ứng"
        }
      ],
      "test_data": {
        "start_date": "2026-04-01",
        "end_date": "2026-04-15"
      },
      "expected_outcome": "Danh sách và biểu đồ chỉ hiển thị giao dịch trong khoảng thời gian đã chọn"
    },
    {
      "id": "TC_FILTER_002",
      "name": "Quick filter \"This Month\" áp dụng đúng khoảng thời gian",
      "priority": "Medium",
      "type": "Functional",
      "preconditions": [
        "Đã có giao dịch trong tháng hiện tại và tháng trước",
        "Màn hình Home đang hiển thị"
      ],
      "steps": [
        {
          "id": "1",
          "action": "Tap option \"This Month\"",
          "expected_result": "Hệ thống map sang date range từ đầu tháng đến hiện tại"
        },
        {
          "id": "2",
          "action": "Kiểm tra danh sách giao dịch",
          "expected_result": "Chỉ hiển thị giao dịch từ 01/04/2026 đến 28/04/2026"
        },
        {
          "id": "3",
          "action": "Kiểm tra biểu đồ",
          "expected_result": "Biểu đồ cập nhật với dữ liệu tháng 4/2026"
        }
      ],
      "test_data": {
        "current_date": "2026-04-28",
        "expected_range": "2026-04-01 to 2026-04-28"
      },
      "expected_outcome": "Quick filter áp dụng đúng khoảng thời gian tháng hiện tại"
    },
    {
      "id": "TC_FILTER_003",
      "name": "Filter được persist sau khi đóng và mở lại app",
      "priority": "Medium",
      "type": "Functional",
      "preconditions": [
        "Ứng dụng đang mở",
        "Chưa có filter nào được áp dụng"
      ],
      "steps": [
        {
          "id": "1",
          "action": "Áp dụng filter \"This Week\"",
          "expected_result": "Danh sách và biểu đồ hiển thị dữ liệu tuần này"
        },
        {
          "id": "2",
          "action": "Đóng ứng dụng hoàn toàn",
          "expected_result": "Ứng dụng bị đóng"
        },
        {
          "id": "3",
          "action": "Mở lại ứng dụng",
          "expected_result": "Ứng dụng khởi động"
        },
        {
          "id": "4",
          "action": "Kiểm tra danh sách và biểu đồ",
          "expected_result": "Filter \"This Week\" vẫn được áp dụng, dữ liệu hiển thị đúng như trước khi đóng app"
        }
      ],
      "test_data": {
        "applied_filter": "This Week"
      },
      "expected_outcome": "Trạng thái filter được lưu và khôi phục chính xác sau khi mở lại ứng dụng"
    }
  ]
}
```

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
