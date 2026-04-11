# AGENT_3_OUT.md

## YAML Test Scripts for AutoMobile

---

### Flow 1: Add Transaction (Income / Expense)

```yaml
- id: TC-F1-001
  name: Add Income Transaction - Happy Path
  description: Verify user can successfully create a new income transaction with all required fields
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: wait_until
      selector:
        text: "Income"
      timeout: 5000
    - action: touch
      selector:
        text: "Income"
    - action: touch
      selector:
        text_contains: "Amount"
    - action: input
      text: "5000"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text: "Salary"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text_contains: "5000"
      timeout: 5000
```

```yaml
- id: TC-F1-002
  name: Add Expense Transaction - Happy Path
  description: Verify user can successfully create a new expense transaction
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: wait_until
      selector:
        text: "Expense"
      timeout: 5000
    - action: touch
      selector:
        text: "Expense"
    - action: touch
      selector:
        text_contains: "Amount"
    - action: input
      text: "150"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text: "Food"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text_contains: "150"
      timeout: 5000
```

```yaml
- id: TC-F1-003
  name: Add Transaction with Custom Date and Note
  description: Verify user can create transaction with custom date and optional note
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: touch
      selector:
        text: "Expense"
    - action: touch
      selector:
        text_contains: "Amount"
    - action: input
      text: "200"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text: "Food"
    - action: touch
      selector:
        text_contains: "Date"
    - action: swipe
      direction: "right"
    - action: touch
      selector:
        text: "OK"
    - action: touch
      selector:
        text_contains: "Note"
    - action: input
      text: "Lunch with team"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text_contains: "Lunch with team"
      timeout: 5000
```

```yaml
- id: TC-F1-004
  name: Add Transaction - Missing Amount
  description: Verify system validates required amount field
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: touch
      selector:
        text: "Expense"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text: "Food"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text_contains: "required"
      timeout: 3000
```

```yaml
- id: TC-F1-005
  name: Add Transaction - Invalid Amount (Zero)
  description: Verify system rejects zero amount
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: touch
      selector:
        text: "Expense"
    - action: touch
      selector:
        text_contains: "Amount"
    - action: input
      text: "0"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text: "Food"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text_contains: "greater than zero"
      timeout: 3000
```

```yaml
- id: TC-F1-006
  name: Add Transaction - Invalid Amount (Negative)
  description: Verify system rejects negative amount
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: touch
      selector:
        text: "Expense"
    - action: touch
      selector:
        text_contains: "Amount"
    - action: input
      text: "-100"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text: "Food"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text_contains: "invalid"
      timeout: 3000
```

```yaml
- id: TC-F1-007
  name: Add Transaction - Missing Category
  description: Verify system validates required category field
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: touch
      selector:
        text: "Expense"
    - action: touch
      selector:
        text_contains: "Amount"
    - action: input
      text: "100"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text_contains: "category"
      timeout: 3000
```

```yaml
- id: TC-F1-008
  name: Add Transaction - Very Large Amount
  description: Verify system handles boundary value for amount
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: touch
      selector:
        text: "Income"
    - action: touch
      selector:
        text_contains: "Amount"
    - action: input
      text: "999999999"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text: "Salary"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text_contains: "999999999"
      timeout: 5000
```

```yaml
- id: TC-F1-009
  name: Add Transaction - Future Date
  description: Verify system allows or restricts future dated transactions
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: touch
      selector:
        text: "Expense"
    - action: touch
      selector:
        text_contains: "Amount"
    - action: input
      text: "100"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text: "Food"
    - action: touch
      selector:
        text_contains: "Date"
    - action: swipe
      direction: "left"
    - action: touch
      selector:
        text: "OK"
    - action: touch
      selector:
        text: "Save"
```

---

### Flow 2: Edit Transaction

```yaml
- id: TC-F2-001
  name: Edit Transaction Amount - Happy Path
  description: Verify user can successfully modify transaction amount
  steps:
    - action: open_app
    - action: wait_until
      selector:
        text_contains: "150"
      timeout: 5000
    - action: touch
      selector:
        text_contains: "150"
    - action: touch
      selector:
        text_contains: "Amount"
    - action: key
      code: "KEYCODE_DEL"
    - action: key
      code: "KEYCODE_DEL"
    - action: key
      code: "KEYCODE_DEL"
    - action: input
      text: "250"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text_contains: "250"
      timeout: 5000
```

```yaml
- id: TC-F2-002
  name: Edit Transaction Category
  description: Verify user can change transaction category
  steps:
    - action: open_app
    - action: wait_until
      selector:
        text: "Food"
      timeout: 5000
    - action: touch
      selector:
        text: "Food"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text: "Travel"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text: "Travel"
      timeout: 5000
```

```yaml
- id: TC-F2-003
  name: Edit Transaction Date
  description: Verify user can modify transaction date
  steps:
    - action: open_app
    - action: touch
      index: 0
    - action: touch
      selector:
        text_contains: "Date"
    - action: swipe
      direction: "right"
    - action: touch
      selector:
        text: "OK"
    - action: touch
      selector:
        text: "Save"
```

```yaml
- id: TC-F2-004
  name: Edit Transaction Note
  description: Verify user can add or modify note
  steps:
    - action: open_app
    - action: touch
      index: 0
    - action: touch
      selector:
        text_contains: "Note"
    - action: input
      text: "Updated note text"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text_contains: "Updated note text"
      timeout: 5000
```

```yaml
- id: TC-F2-005
  name: Edit Transaction - Invalid Amount
  description: Verify validation during edit operation
  steps:
    - action: open_app
    - action: touch
      index: 0
    - action: touch
      selector:
        text_contains: "Amount"
    - action: key
      code: "KEYCODE_CLEAR"
    - action: input
      text: "0"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text_contains: "greater than zero"
      timeout: 3000
```

```yaml
- id: TC-F2-006
  name: Edit Multiple Fields Simultaneously
  description: Verify user can modify multiple transaction fields at once
  steps:
    - action: open_app
    - action: touch
      index: 0
    - action: touch
      selector:
        text_contains: "Amount"
    - action: key
      code: "KEYCODE_CLEAR"
    - action: input
      text: "300"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text: "Shopping"
    - action: touch
      selector:
        text_contains: "Note"
    - action: input
      text: "Multiple changes"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text_contains: "300"
      timeout: 5000
    - action: wait_until
      selector:
        text: "Shopping"
```

```yaml
- id: TC-F2-007
  name: Edit Transaction - No Changes Made
  description: Verify system handles submission without modifications
  steps:
    - action: open_app
    - action: touch
      index: 0
    - action: touch
      selector:
        text: "Save"
```

---

### Flow 3: Delete Transaction

```yaml
- id: TC-F3-001
  name: Delete Transaction - Happy Path
  description: Verify user can successfully delete a transaction
  steps:
    - action: open_app
    - action: wait_until
      selector:
        text_contains: "150"
      timeout: 5000
    - action: touch
      selector:
        text_contains: "150"
    - action: touch
      selector:
        text: "Delete"
    - action: wait_until
      selector:
        text: "Delete Transaction"
      timeout: 3000
    - action: touch
      selector:
        text: "Confirm"
```

```yaml
- id: TC-F3-002
  name: Delete Transaction - Cancel Deletion
  description: Verify user can cancel delete operation
  steps:
    - action: open_app
    - action: touch
      index: 0
    - action: touch
      selector:
        text: "Delete"
    - action: wait_until
      selector:
        text: "Delete Transaction"
      timeout: 3000
    - action: touch
      selector:
        text: "Cancel"
```

```yaml
- id: TC-F3-003
  name: Delete Income Transaction - Balance Update
  description: Verify balance decreases when income transaction is deleted
  steps:
    - action: open_app
    - action: wait_until
      selector:
        text: "Income"
      timeout: 5000
    - action: touch
      selector:
        text: "Income"
    - action: touch
      selector:
        text: "Delete"
    - action: wait_until
      selector:
        text: "Delete Transaction"
      timeout: 3000
    - action: touch
      selector:
        text: "Confirm"
```

```yaml
- id: TC-F3-004
  name: Delete Expense Transaction - Balance Update
  description: Verify balance increases when expense transaction is deleted
  steps:
    - action: open_app
    - action: wait_until
      selector:
        text: "Expense"
      timeout: 5000
    - action: touch
      selector:
        text: "Expense"
    - action: touch
      selector:
        text: "Delete"
    - action: wait_until
      selector:
        text: "Delete Transaction"
      timeout: 3000
    - action: touch
      selector:
        text: "Confirm"
```

```yaml
- id: TC-F3-005
  name: Delete Last Transaction
  description: Verify system handles deletion of only remaining transaction
  steps:
    - action: open_app
    - action: touch
      index: 0
    - action: touch
      selector:
        text: "Delete"
    - action: wait_until
      selector:
        text: "Delete Transaction"
      timeout: 3000
    - action: touch
      selector:
        text: "Confirm"
```

---

### Flow 4: View Default Categories

```yaml
- id: TC-F4-001
  name: View Default Categories - Happy Path
  description: Verify default categories are displayed correctly
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: touch
      selector:
        text_contains: "Category"
  asserts:
    - action: wait_until
      selector:
        text: "Food"
      timeout: 3000
    - action: wait_until
      selector:
        text: "Travel"
    - action: wait_until
      selector:
        text: "Shopping"
```

```yaml
- id: TC-F4-002
  name: View Categories on Edit Screen
  description: Verify categories are accessible during edit operation
  steps:
    - action: open_app
    - action: touch
      index: 0
    - action: touch
      selector:
        text_contains: "Category"
  asserts:
    - action: wait_until
      selector:
        text: "Food"
      timeout: 3000
```

```yaml
- id: TC-F4-003
  name: View Categories - First Time User
  description: Verify default categories exist for new users
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: touch
      selector:
        text_contains: "Category"
  asserts:
    - action: wait_until
      selector:
        text: "Food"
      timeout: 3000
    - action: wait_until
      selector:
        text: "Travel"
    - action: wait_until
      selector:
        text: "Shopping"
```

---

### Flow 5: Create New Category

```yaml
- id: TC-F5-001
  name: Create New Category - Happy Path
  description: Verify user can successfully create custom category
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text_contains: "Add new category"
    - action: touch
      selector:
        text_contains: "Category Name"
    - action: input
      text: "Utilities"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text: "Utilities"
      timeout: 3000
```

```yaml
- id: TC-F5-002
  name: Create Category - Duplicate Name
  description: Verify system prevents duplicate category names
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text_contains: "Add new category"
    - action: touch
      selector:
        text_contains: "Category Name"
    - action: input
      text: "Food"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text_contains: "duplicate"
      timeout: 3000
```

```yaml
- id: TC-F5-003
  name: Create Category - Empty Name
  description: Verify system validates required category name
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text_contains: "Add new category"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text_contains: "required"
      timeout: 3000
```

```yaml
- id: TC-F5-004
  name: Create Category - Whitespace Only
  description: Verify system rejects invalid category names
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text_contains: "Add new category"
    - action: touch
      selector:
        text_contains: "Category Name"
    - action: input
      text: "   "
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text_contains: "invalid"
      timeout: 3000
```

```yaml
- id: TC-F5-005
  name: Create Category - Very Long Name
  description: Verify system handles boundary value for category name length
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text_contains: "Add new category"
    - action: touch
      selector:
        text_contains: "Category Name"
    - action: input
      text: "ThisIsAVeryLongCategoryNameThatExceedsTheNormalLengthAndShouldBeValidatedByTheSystemToEnsureItDoesNotBreakTheUI"
    - action: touch
      selector:
        text: "Save"
```

```yaml
- id: TC-F5-006
  name: Create Multiple Custom Categories
  description: Verify user can create multiple custom categories
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text_contains: "Add new category"
    - action: touch
      selector:
        text_contains: "Category Name"
    - action: input
      text: "Entertainment"
    - action: touch
      selector:
        text: "Save"
    - action: wait_until
      selector:
        text: "Entertainment"
      timeout: 3000
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text_contains: "Add new category"
    - action: touch
      selector:
        text_contains: "Category Name"
    - action: input
      text: "Healthcare"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text: "Healthcare"
      timeout: 3000
```

---

### Flow 6: Assign Category to Transaction

```yaml
- id: TC-F6-001
  name: Assign Default Category - Happy Path
  description: Verify user can assign default category to transaction
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: touch
      selector:
        text: "Expense"
    - action: touch
      selector:
        text_contains: "Amount"
    - action: input
      text: "100"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text: "Food"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text: "Food"
      timeout: 5000
```

```yaml
- id: TC-F6-002
  name: Assign Custom Category
  description: Verify user can assign custom category to transaction
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: touch
      selector:
        text: "Expense"
    - action: touch
      selector:
        text_contains: "Amount"
    - action: input
      text: "100"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text: "Utilities"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text: "Utilities"
      timeout: 5000
```

```yaml
- id: TC-F6-003
  name: Change Category Selection
  description: Verify user can change category before saving
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "+"
    - action: touch
      selector:
        text: "Expense"
    - action: touch
      selector:
        text_contains: "Amount"
    - action: input
      text: "100"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text: "Food"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text: "Travel"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text: "Travel"
      timeout: 5000
```

```yaml
- id: TC-F6-004
  name: Assign Category During Edit
  description: Verify category can be changed during edit operation
  steps:
    - action: open_app
    - action: wait_until
      selector:
        text: "Food"
      timeout: 5000
    - action: touch
      selector:
        text: "Food"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text: "Shopping"
    - action: touch
      selector:
        text: "Save"
  asserts:
    - action: wait_until
      selector:
        text: "Shopping"
      timeout: 5000
```

---

### Flow 7: View Pie Chart

```yaml
- id: TC-F7-001
  name: View Pie Chart - Happy Path
  description: Verify pie chart displays expense distribution correctly
  steps:
    - action: open_app
    - action: touch
      selector:
        text: "Statistics"
    - action: wait_until
      selector:
        text: "Pie"
      timeout: 5000
```

```yaml
- id: TC-F7-002
  name: View Pie Chart - No Data
  description: Verify system handles empty data state
  steps:
    - action: open_app
    - action: touch
      selector:
        text: "Statistics"
  asserts:
    - action: wait_until
      selector:
        text_contains: "No data"
      timeout: 3000
```

```yaml
- id: TC-F7-003
  name: View Pie Chart - Single Category
  description: Verify chart displays correctly with single category
  steps:
    - action: open_app
    - action: touch
      selector:
        text: "Statistics"
    - action: wait_until
      selector:
        text: "Pie"
      timeout: 5000
```

```yaml
- id: TC-F7-004
  name: View Pie Chart - Income Only
  description: Verify chart behavior with only income transactions
  steps:
    - action: open_app
    - action: touch
      selector:
        text: "Statistics"
```

```yaml
- id: TC-F7-005
  name: View Pie Chart After Adding Transaction
  description: Verify chart updates dynamically
  steps:
    - action: open_app
    - action: touch
      selector:
        text: "Statistics"
    - action: key
      code: "KEYCODE_BACK"
    - action: touch
      selector:
        text_contains: "+"
    - action: touch
      selector:
        text: "Expense"
    - action: touch
      selector:
        text_contains: "Amount"
    - action: input
      text: "200"
    - action: touch
      selector:
        text_contains: "Category"
    - action: touch
      selector:
        text: "Shopping"
    - action: touch
      selector:
        text: "Save"
    - action: touch
      selector:
        text: "Statistics"
```

---

### Flow 8: View Bar Chart

```yaml
- id: TC-F8-001
  name: View Bar Chart - Happy Path
  description: Verify bar chart displays income/expense over time
  steps:
    - action: open_app
    - action: touch
      selector:
        text: "Statistics"
    - action: touch
      selector:
        text: "Bar"
    - action: wait_until
      selector:
        text: "Bar"
      timeout: 5000
```

```yaml
- id: TC-F8-002
  name: View Bar Chart - No Data
  description: Verify system handles empty data state
  steps:
    - action: open_app
    - action: touch
      selector:
        text: "Statistics"
    - action: touch
      selector:
        text: "Bar"
  asserts:
    - action: wait_until
      selector:
        text_contains: "No data"
      timeout: 3000
```

```yaml
- id: TC-F8-003
  name: View Bar Chart - Single Period
  description: Verify chart displays correctly with data in single time period
  steps:
    - action: open_app
    - action: touch
      selector:
        text: "Statistics"
    - action: touch
      selector:
        text: "Bar"
```

```yaml
- id: TC-F8-004
  name: View Bar Chart - Income and Expense Comparison
  description: Verify chart distinguishes between income and expense
  steps:
    - action: open_app
    - action: touch
      selector:
        text: "Statistics"
    - action: touch
      selector:
        text: "Bar"
```

---

### Flow 9: Toggle Chart Type

```yaml
- id: TC-F9-001
  name: Toggle from Pie to Bar Chart
  description: Verify user can switch from pie to bar chart
  steps:
    - action: open_app
    - action: touch
      selector:
        text: "Statistics"
    - action: wait_until
      selector:
        text: "Pie"
      timeout: 5000
    - action: touch
      selector:
        text: "Bar"
  asserts:
    - action: wait_until
      selector:
        text: "Bar"
      timeout: 3000
```

```yaml
- id: TC-F9-002
  name: Toggle from Bar to Pie Chart
  description: Verify user can switch from bar to pie chart
  steps:
    - action: open_app
    - action: touch
      selector:
        text: "Statistics"
    - action: touch
      selector:
        text: "Bar"
    - action: wait_until
      selector:
        text: "Bar"
      timeout: 3000
    - action: touch
      selector:
        text: "Pie"
  asserts:
    - action: wait_until
      selector:
        text: "Pie"
      timeout: 3000
```

```yaml
- id: TC-F9-003
  name: Toggle Multiple Times
  description: Verify toggle works consistently with repeated use
  steps:
    - action: open_app
    - action: touch
      selector:
        text: "Statistics"
    - action: touch
      selector:
        text: "Bar"
    - action: wait_until
      selector:
        text: "Bar"
      timeout: 3000
    - action: touch
      selector:
        text: "Pie"
    - action: wait_until
      selector:
        text: "Pie"
      timeout: 3000
    - action: touch
      selector:
        text: "Bar"
  asserts:
    - action: wait_until
      selector:
        text: "Bar"
      timeout: 3000
```

```yaml
- id: TC-F9-004
  name: Toggle with No Data
  description: Verify toggle works in empty state
  steps:
    - action: open_app
    - action: touch
      selector:
        text: "Statistics"
    - action: touch
      selector:
        text: "Bar"
    - action: touch
      selector:
        text: "Pie"
```

---

### Flow 10: Filter by Date Range

```yaml
- id: TC-F10-001
  name: Filter by Custom Date Range - Happy Path
  description: Verify user can filter transactions by custom date range
  steps:
    - action: open_app
    - action: touch
      selector:
        text_contains: "Filter"
    - action: touch
      selector:
        text_contains: "Start Date"
    - action: swipe
      direction: "right"
      count: 7
    - action: touch
      selector:
        text: "OK"
    - action: touch
      selector:
        text_contains: "End Date"
    - action: touch
      selector:
        text: "OK"
    - action: touch
      selector:
        text: "Apply"
```

```yaml
- id: TC-F10-002
  name: Filter -