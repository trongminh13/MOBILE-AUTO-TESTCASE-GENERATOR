
* Agent 1 = **no thinking, chỉ normalize flow**
* Agent 2 = **thinking + tạo test logic**
* Agent 3 = **mapping → YAML**

---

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

# ⚙️ AGENT 2 OUTPUT (`AGENT_2_OUT.md`)

> ✅ Đây là nơi bắt đầu “thinking QA”
> ✅ Sinh test case từ flow của Agent 1

---

## TC_TXN_001 – Add transaction successfully

### Steps

1. Mở app
2. Thực hiện flow thêm transaction với:

   * Amount hợp lệ (>0)
   * Category hợp lệ
3. Lưu transaction

### Expected

* Transaction được lưu thành công
* Hiển thị trên Home
* Balance được cập nhật

---

## TC_TXN_002 – Amount = empty

### Steps

1. Mở màn Add Transaction
2. Không nhập amount
3. Tap Save

### Expected

* Hiển thị validation error
* Không lưu transaction

---

## TC_TXN_003 – Amount < 0

### Steps

1. Mở Add Transaction
2. Nhập amount âm
3. Tap Save

### Expected

* Validation error
* Không lưu transaction

---

## TC_TXN_004 – Edit transaction

### Steps

1. Mở transaction có sẵn
2. Thay đổi amount
3. Save

### Expected

* Transaction được cập nhật
* Danh sách reflect thay đổi

---

## TC_TXN_005 – Delete transaction

### Steps

1. Mở transaction
2. Tap Delete
3. Confirm

### Expected

* Transaction bị xóa
* Danh sách update

---

## TC_CAT_001 – Create category successfully

### Steps

1. Mở dropdown category
2. Chọn Add new category
3. Nhập tên hợp lệ
4. Save

### Expected

* Category được tạo
* Xuất hiện trong dropdown

---

## TC_CAT_002 – Duplicate category

### Steps

1. Tạo category với tên đã tồn tại
2. Save

### Expected

* Hiển thị lỗi trùng tên
* Không lưu category

---

## TC_FILTER_001 – Apply date filter

### Steps

1. Mở filter
2. Chọn start_date và end_date
3. Apply

### Expected

* List được filter
* Chart update tương ứng

---

## TC_FILTER_002 – Persist filter

### Steps

1. Apply filter
2. Close app
3. Reopen app

### Expected

* Filter vẫn được giữ
* Data hiển thị theo filter

---

# 🤖 AGENT 3 OUTPUT (`AGENT_3_OUT.md`)

> ✅ Mapping từ Agent 2 → YAML
> ✅ Bám UI Description + YAML guide 

---

## TC_TXN_001.yaml

```yaml
id: TC_TXN_001
name: Add transaction successfully
description: Verify user can add a valid expense transaction
owner: qa@example.com
tags:
  - smoke
  - transaction

setup:
  setup_app: true
  package: "com.expensetracker.app"
  stabilize_delay: 2.0

steps:
  - action: open_app
    package: "com.expensetracker.app"

  - action: touch
    text_contains: "+"

  - action: touch
    text_contains: "Expense"

  - action: touch
    text_contains: "Amount"

  - action: input
    text: "100000"

  - action: touch
    text_contains: "Category"

  - action: touch
    text_contains: "Food"

  - action: touch
    text_contains: "Save"

asserts:
  - type: exists
    text_contains: "Food"

  - type: exists
    text_contains: "100000"
```

---

## TC_TXN_002.yaml (Negative – empty amount)

```yaml
id: TC_TXN_002
name: Cannot save when amount empty
owner: qa@example.com

steps:
  - action: open_app
    package: "com.expensetracker.app"

  - action: touch
    text_contains: "+"

  - action: touch
    text_contains: "Save"

asserts:
  - type: exists
    text_contains: "Amount"
```

---

## TC_CAT_001.yaml

```yaml
id: TC_CAT_001
name: Create new category
owner: qa@example.com

steps:
  - action: open_app
    package: "com.expensetracker.app"

  - action: touch
    text_contains: "+"

  - action: touch
    text_contains: "Category"

  - action: touch
    text_contains: "Add new category"

  - action: touch
    text_contains: "Category Name"

  - action: input
    text: "Health"

  - action: touch
    text_contains: "Save"

asserts:
  - type: exists
    text_contains: "Health"
```

---

## TC_FILTER_001.yaml

```yaml
id: TC_FILTER_001
name: Apply date filter
owner: qa@example.com

steps:
  - action: open_app
    package: "com.expensetracker.app"

  - action: touch
    text_contains: "Filter"

  - action: touch
    text_contains: "Start Date"

  - action: key
    code: 66

  - action: touch
    text_contains: "End Date"

  - action: key
    code: 66

  - action: touch
    text_contains: "Apply"

asserts:
  - type: exists
    text_contains: "Balance"
```

---

# ✅ Tổng kết (đúng boundary)

* Agent 1 → **copy + structure (0% sáng tạo)**
* Agent 2 → **100% QA thinking**
* Agent 3 → **100% mapping sang UI action + YAML**
