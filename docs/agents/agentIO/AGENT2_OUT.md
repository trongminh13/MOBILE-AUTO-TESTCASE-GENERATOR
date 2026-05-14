# ⚙️ AGENT 2 OUTPUT (`AGENT_2_OUT.md`)

> ✅ Đây là nơi bắt đầu “thinking QA”
> ✅ Sinh test case từ flow của Agent 1

---

## TC_TXN_001_H_01 – Add transaction successfully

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
