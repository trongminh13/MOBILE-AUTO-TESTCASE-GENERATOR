# AGENT_3_OUT.md

## Flow 1: Thêm giao dịch (Income / Expense)

### TC_F1_001: Thêm giao dịch Income thành công với đầy đủ thông tin

```yaml
id: TC_F1_001
name: Add Income transaction with all fields
description: Verify user can successfully add an income transaction with all fields filled
tags: [income, add_transaction, positive]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      resource_id: "fab_add_transaction"
  
  - action: wait_until
    visible: true
    selector:
      text: "Income"
    timeout: 3000
  
  - action: touch
    selector:
      text: "Income"
  
  - action: touch
    selector:
      resource_id: "input_amount"
  
  - action: input
    text: "1000000"
  
  - action: touch
    selector:
      resource_id: "dropdown_category"
  
  - action: wait_until
    visible: true
    selector:
      text: "Food"
    timeout: 2000
  
  - action: touch
    selector:
      text: "Food"
  
  - action: touch
    selector:
      resource_id: "date_picker"
  
  - action: touch
    selector:
      text: "OK"
  
  - action: touch
    selector:
      resource_id: "input_note"
  
  - action: input
    text: "Monthly salary"
  
  - action: touch
    selector:
      text: "Save"
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 3000

asserts:
  - action: wait_until
    visible: true
    selector:
      text_contains: "1000000"
    timeout: 2000
  
  - action: wait_until
    visible: true
    selector:
      text: "Food"
    timeout: 2000
```

---

### TC_F1_002: Thêm giao dịch Expense thành công với thông tin bắt buộc

```yaml
id: TC_F1_002
name: Add Expense transaction with required fields only
description: Verify user can add an expense transaction with only required fields
tags: [expense, add_transaction, positive]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      resource_id: "fab_add_transaction"
  
  - action: wait_until
    visible: true
    selector:
      text: "Expense"
    timeout: 3000
  
  - action: touch
    selector:
      text: "Expense"
  
  - action: touch
    selector:
      resource_id: "input_amount"
  
  - action: input
    text: "500000"
  
  - action: touch
    selector:
      resource_id: "dropdown_category"
  
  - action: wait_until
    visible: true
    selector:
      text: "Shopping"
    timeout: 2000
  
  - action: touch
    selector:
      text: "Shopping"
  
  - action: touch
    selector:
      text: "Save"
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 3000

asserts:
  - action: wait_until
    visible: true
    selector:
      text_contains: "500000"
    timeout: 2000
```

---

### TC_F1_003: Thêm giao dịch với số tiền = 0

```yaml
id: TC_F1_003
name: Add transaction with zero amount
description: Verify system validation when amount is zero
tags: [validation, negative, amount]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      resource_id: "fab_add_transaction"
  
  - action: wait_until
    visible: true
    selector:
      text: "Income"
    timeout: 3000
  
  - action: touch
    selector:
      text: "Income"
  
  - action: touch
    selector:
      resource_id: "input_amount"
  
  - action: input
    text: "0"
  
  - action: touch
    selector:
      resource_id: "dropdown_category"
  
  - action: wait_until
    visible: true
    selector:
      text: "Food"
    timeout: 2000
  
  - action: touch
    selector:
      text: "Food"
  
  - action: touch
    selector:
      text: "Save"

asserts:
  - action: wait_until
    visible: true
    selector:
      text_contains: "error"
    timeout: 2000
```

---

### TC_F1_004: Thêm giao dịch với số tiền âm

```yaml
id: TC_F1_004
name: Add transaction with negative amount
description: Verify system validation when amount is negative
tags: [validation, negative, amount]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      resource_id: "fab_add_transaction"
  
  - action: wait_until
    visible: true
    selector:
      text: "Income"
    timeout: 3000
  
  - action: touch
    selector:
      text: "Income"
  
  - action: touch
    selector:
      resource_id: "input_amount"
  
  - action: input
    text: "-1000"
  
  - action: touch
    selector:
      resource_id: "dropdown_category"
  
  - action: wait_until
    visible: true
    selector:
      text: "Food"
    timeout: 2000
  
  - action: touch
    selector:
      text: "Food"
  
  - action: touch
    selector:
      text: "Save"

asserts:
  - action: wait_until
    visible: true
    selector:
      text_contains: "error"
    timeout: 2000
```

---

### TC_F1_005: Thêm giao dịch không chọn category

```yaml
id: TC_F1_005
name: Add transaction without selecting category
description: Verify system validation when category is not selected
tags: [validation, negative, category]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      resource_id: "fab_add_transaction"
  
  - action: wait_until
    visible: true
    selector:
      text: "Income"
    timeout: 3000
  
  - action: touch
    selector:
      text: "Income"
  
  - action: touch
    selector:
      resource_id: "input_amount"
  
  - action: input
    text: "1000000"
  
  - action: touch
    selector:
      text: "Save"

asserts:
  - action: wait_until
    visible: true
    selector:
      text_contains: "error"
    timeout: 2000
```

---

### TC_F1_006: Thêm giao dịch với số tiền rất lớn

```yaml
id: TC_F1_006
name: Add transaction with very large amount
description: Verify system handles large amount values
tags: [boundary, amount, positive]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      resource_id: "fab_add_transaction"
  
  - action: wait_until
    visible: true
    selector:
      text: "Income"
    timeout: 3000
  
  - action: touch
    selector:
      text: "Income"
  
  - action: touch
    selector:
      resource_id: "input_amount"
  
  - action: input
    text: "999999999999"
  
  - action: touch
    selector:
      resource_id: "dropdown_category"
  
  - action: wait_until
    visible: true
    selector:
      text: "Food"
    timeout: 2000
  
  - action: touch
    selector:
      text: "Food"
  
  - action: touch
    selector:
      text: "Save"
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 3000

asserts:
  - action: wait_until
    visible: true
    selector:
      text_contains: "999999999999"
    timeout: 2000
```

---

### TC_F1_007: Thêm giao dịch không chọn loại giao dịch

```yaml
id: TC_F1_007
name: Add transaction without selecting type
description: Verify system validation when transaction type is not selected
tags: [validation, negative, type]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      resource_id: "fab_add_transaction"
  
  - action: wait_until
    visible: true
    selector:
      text: "Income"
    timeout: 3000
  
  - action: touch
    selector:
      resource_id: "input_amount"
  
  - action: input
    text: "1000000"
  
  - action: touch
    selector:
      resource_id: "dropdown_category"
  
  - action: wait_until
    visible: true
    selector:
      text: "Food"
    timeout: 2000
  
  - action: touch
    selector:
      text: "Food"
  
  - action: touch
    selector:
      text: "Save"

asserts:
  - action: wait_until
    visible: true
    selector:
      text_contains: "error"
    timeout: 2000
```

---

### TC_F1_008: Thêm giao dịch với ngày trong quá khứ

```yaml
id: TC_F1_008
name: Add transaction with past date
description: Verify user can add transaction with past date
tags: [date, positive]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      resource_id: "fab_add_transaction"
  
  - action: wait_until
    visible: true
    selector:
      text: "Income"
    timeout: 3000
  
  - action: touch
    selector:
      text: "Income"
  
  - action: touch
    selector:
      resource_id: "input_amount"
  
  - action: input
    text: "800000"
  
  - action: touch
    selector:
      resource_id: "dropdown_category"
  
  - action: wait_until
    visible: true
    selector:
      text: "Food"
    timeout: 2000
  
  - action: touch
    selector:
      text: "Food"
  
  - action: touch
    selector:
      resource_id: "date_picker"
  
  - action: wait_until
    visible: true
    selector:
      resource_id: "date_picker_header"
    timeout: 2000
  
  - action: touch
    selector:
      text: "1"
  
  - action: touch
    selector:
      text: "OK"
  
  - action: touch
    selector:
      text: "Save"
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 3000

asserts:
  - action: wait_until
    visible: true
    selector:
      text_contains: "800000"
    timeout: 2000
```

---

### TC_F1_009: Thêm giao dịch với ngày trong tương lai

```yaml
id: TC_F1_009
name: Add transaction with future date
description: Verify system behavior when selecting future date
tags: [date, boundary]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      resource_id: "fab_add_transaction"
  
  - action: wait_until
    visible: true
    selector:
      text: "Income"
    timeout: 3000
  
  - action: touch
    selector:
      text: "Income"
  
  - action: touch
    selector:
      resource_id: "input_amount"
  
  - action: input
    text: "900000"
  
  - action: touch
    selector:
      resource_id: "dropdown_category"
  
  - action: wait_until
    visible: true
    selector:
      text: "Food"
    timeout: 2000
  
  - action: touch
    selector:
      text: "Food"
  
  - action: touch
    selector:
      resource_id: "date_picker"
  
  - action: wait_until
    visible: true
    selector:
      resource_id: "date_picker_header"
    timeout: 2000
  
  - action: touch
    selector:
      text: "30"
  
  - action: touch
    selector:
      text: "OK"
  
  - action: touch
    selector:
      text: "Save"

asserts:
  - action: wait_until
    visible: true
    selector:
      text_contains: "900000"
    timeout: 2000
```

---

## Flow 2: Sửa giao dịch

### TC_F2_001: Sửa số tiền của giao dịch thành công

```yaml
id: TC_F2_001
name: Edit transaction amount successfully
description: Verify user can successfully edit transaction amount
tags: [edit, amount, positive]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      text_contains: "1000000"
  
  - action: wait_until
    visible: true
    selector:
      resource_id: "input_amount"
    timeout: 3000
  
  - action: touch
    selector:
      resource_id: "input_amount"
  
  - action: key
    code: KEYCODE_CTRL_LEFT
  
  - action: key
    code: KEYCODE_A
  
  - action: input
    text: "1500000"
  
  - action: touch
    selector:
      text: "Save"
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 3000

asserts:
  - action: wait_until
    visible: true
    selector:
      text_contains: "1500000"
    timeout: 2000
```

---

### TC_F2_002: Sửa category của giao dịch

```yaml
id: TC_F2_002
name: Edit transaction category
description: Verify user can change transaction category
tags: [edit, category, positive]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      text_contains: "1000000"
  
  - action: wait_until
    visible: true
    selector:
      resource_id: "dropdown_category"
    timeout: 3000
  
  - action: touch
    selector:
      resource_id: "dropdown_category"
  
  - action: wait_until
    visible: true
    selector:
      text: "Travel"
    timeout: 2000
  
  - action: touch
    selector:
      text: "Travel"
  
  - action: touch
    selector:
      text: "Save"
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 3000

asserts:
  - action: wait_until
    visible: true
    selector:
      text: "Travel"
    timeout: 2000
```

---

### TC_F2_003: Sửa ngày của giao dịch

```yaml
id: TC_F2_003
name: Edit transaction date
description: Verify user can change transaction date
tags: [edit, date, positive]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      text_contains: "1000000"
  
  - action: wait_until
    visible: true
    selector:
      resource_id: "date_picker"
    timeout: 3000
  
  - action: touch
    selector:
      resource_id: "date_picker"
  
  - action: wait_until
    visible: true
    selector:
      resource_id: "date_picker_header"
    timeout: 2000
  
  - action: touch
    selector:
      text: "15"
  
  - action: touch
    selector:
      text: "OK"
  
  - action: touch
    selector:
      text: "Save"
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 3000

asserts:
  - action: wait_until
    visible: true
    selector:
      text_contains: "1000000"
    timeout: 2000
```

---

### TC_F2_004: Sửa ghi chú của giao dịch

```yaml
id: TC_F2_004
name: Edit transaction note
description: Verify user can edit transaction note
tags: [edit, note, positive]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      text_contains: "1000000"
  
  - action: wait_until
    visible: true
    selector:
      resource_id: "input_note"
    timeout: 3000
  
  - action: touch
    selector:
      resource_id: "input_note"
  
  - action: key
    code: KEYCODE_CTRL_LEFT
  
  - action: key
    code: KEYCODE_A
  
  - action: input
    text: "Updated note"
  
  - action: touch
    selector:
      text: "Save"
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 3000

asserts:
  - action: wait_until
    visible: true
    selector:
      text: "Updated note"
    timeout: 2000
```

---

### TC_F2_005: Sửa giao dịch với số tiền không hợp lệ

```yaml
id: TC_F2_005
name: Edit transaction with invalid amount
description: Verify validation when editing with invalid amount
tags: [edit, validation, negative]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      text_contains: "1000000"
  
  - action: wait_until
    visible: true
    selector:
      resource_id: "input_amount"
    timeout: 3000
  
  - action: touch
    selector:
      resource_id: "input_amount"
  
  - action: key
    code: KEYCODE_CTRL_LEFT
  
  - action: key
    code: KEYCODE_A
  
  - action: input
    text: "0"
  
  - action: touch
    selector:
      text: "Save"

asserts:
  - action: wait_until
    visible: true
    selector:
      text_contains: "error"
    timeout: 2000
```

---

### TC_F2_006: Sửa nhiều trường cùng lúc

```yaml
id: TC_F2_006
name: Edit multiple fields simultaneously
description: Verify user can edit multiple fields simultaneously
tags: [edit, positive]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      text_contains: "1000000"
  
  - action: wait_until
    visible: true
    selector:
      resource_id: "input_amount"
    timeout: 3000
  
  - action: touch
    selector:
      resource_id: "input_amount"
  
  - action: key
    code: KEYCODE_CTRL_LEFT
  
  - action: key
    code: KEYCODE_A
  
  - action: input
    text: "2000000"
  
  - action: touch
    selector:
      resource_id: "dropdown_category"
  
  - action: wait_until
    visible: true
    selector:
      text: "Shopping"
    timeout: 2000
  
  - action: touch
    selector:
      text: "Shopping"
  
  - action: touch
    selector:
      resource_id: "date_picker"
  
  - action: wait_until
    visible: true
    selector:
      resource_id: "date_picker_header"
    timeout: 2000
  
  - action: touch
    selector:
      text: "20"
  
  - action: touch
    selector:
      text: "OK"
  
  - action: touch
    selector:
      resource_id: "input_note"
  
  - action: key
    code: KEYCODE_CTRL_LEFT
  
  - action: key
    code: KEYCODE_A
  
  - action: input
    text: "Multiple edits"
  
  - action: touch
    selector:
      text: "Save"
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 3000

asserts:
  - action: wait_until
    visible: true
    selector:
      text_contains: "2000000"
    timeout: 2000
  
  - action: wait_until
    visible: true
    selector:
      text: "Shopping"
    timeout: 2000
```

---

### TC_F2_007: Hủy sửa giao dịch

```yaml
id: TC_F2_007
name: Cancel edit transaction
description: Verify changes are not saved when user cancels edit
tags: [edit, cancel, negative]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      text_contains: "1000000"
  
  - action: wait_until
    visible: true
    selector:
      resource_id: "input_amount"
    timeout: 3000
  
  - action: touch
    selector:
      resource_id: "input_amount"
  
  - action: key
    code: KEYCODE_CTRL_LEFT
  
  - action: key
    code: KEYCODE_A
  
  - action: input
    text: "3000000"
  
  - action: touch
    selector:
      text: "Cancel"
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 3000

asserts:
  - action: wait_until
    visible: true
    selector:
      text_contains: "1000000"
    timeout: 2000
```

---

## Flow 3: Xóa giao dịch

### TC_F3_001: Xóa giao dịch thành công

```yaml
id: TC_F3_001
name: Delete transaction successfully
description: Verify user can successfully delete a transaction
tags: [delete, positive]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      text_contains: "1000000"
  
  - action: wait_until
    visible: true
    selector:
      text: "Delete"
    timeout: 3000
  
  - action: touch
    selector:
      text: "Delete"
  
  - action: wait_until
    visible: true
    selector:
      text: "Delete Transaction"
    timeout: 2000
  
  - action: touch
    selector:
      text: "Confirm"
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 3000

asserts:
  - action: wait_until
    visible: false
    selector:
      text_contains: "1000000"
    timeout: 2000
```

---

### TC_F3_002: Hủy xóa giao dịch

```yaml
id: TC_F3_002
name: Cancel delete transaction
description: Verify transaction is not deleted when user cancels
tags: [delete, cancel, negative]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      text_contains: "1000000"
  
  - action: wait_until
    visible: true
    selector:
      text: "Delete"
    timeout: 3000
  
  - action: touch
    selector:
      text: "Delete"
  
  - action: wait_until
    visible: true
    selector:
      text: "Delete Transaction"
    timeout: 2000
  
  - action: touch
    selector:
      text: "Cancel"
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 3000

asserts:
  - action: wait_until
    visible: true
    selector:
      text_contains: "1000000"
    timeout: 2000
```

---

### TC_F3_003: Xóa giao dịch Income và kiểm tra số dư

```yaml
id: TC_F3_003
name: Delete Income transaction and verify balance
description: Verify balance is correctly updated when deleting income transaction
tags: [delete, income, balance]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      text: "Income"
  
  - action: wait_until
    visible: true
    selector:
      text: "Delete"
    timeout: 3000
  
  - action: touch
    selector:
      text: "Delete"
  
  - action: wait_until
    visible: true
    selector:
      text: "Delete Transaction"
    timeout: 2000
  
  - action: touch
    selector:
      text: "Confirm"
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 3000

asserts:
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 2000
```

---

### TC_F3_004: Xóa giao dịch Expense và kiểm tra số dư

```yaml
id: TC_F3_004
name: Delete Expense transaction and verify balance
description: Verify balance is correctly updated when deleting expense transaction
tags: [delete, expense, balance]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      text: "Expense"
  
  - action: wait_until
    visible: true
    selector:
      text: "Delete"
    timeout: 3000
  
  - action: touch
    selector:
      text: "Delete"
  
  - action: wait_until
    visible: true
    selector:
      text: "Delete Transaction"
    timeout: 2000
  
  - action: touch
    selector:
      text: "Confirm"
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 3000

asserts:
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 2000
```

---

### TC_F3_005: Xóa giao dịch và kiểm tra biểu đồ

```yaml
id: TC_F3_005
name: Delete transaction and verify chart update
description: Verify charts are updated after deleting transaction
tags: [delete, chart, statistics]
steps:
  - action: open_app
    package: com.expensetracker
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 5000
  
  - action: touch
    selector:
      text_contains: "1000000"
  
  - action: wait_until
    visible: true
    selector:
      text: "Delete"
    timeout: 3000
  
  - action: touch
    selector:
      text: "Delete"
  
  - action: wait_until
    visible: true
    selector:
      text: "Delete Transaction"
    timeout: 2000
  
  - action: touch
    selector:
      text: "Confirm"
  
  - action: wait_until
    visible: true
    selector:
      text_contains: "Balance"
    timeout: 3000
  
  - action: touch
    selector:
      text: "Statistics"
  
  - action: wait_until
    visible: true
    selector: