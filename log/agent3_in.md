# AGENT_2_OUT.md

## Test Scenarios

---

### Flow 1: Add Transaction (Income / Expense)

#### TC-F1-001: Add Income Transaction - Happy Path
**Objective**: Verify user can successfully create a new income transaction with all required fields

**Steps**:
1. Open application
2. Navigate to Add Transaction screen
3. Select transaction type as "Income"
4. Enter valid amount (e.g., 5000)
5. Select a category (e.g., Salary)
6. Accept default date and time
7. Submit transaction

**Expected Result**: Transaction is saved successfully, user returns to Home screen, new income transaction appears in list, balance increases by entered amount

---

#### TC-F1-002: Add Expense Transaction - Happy Path
**Objective**: Verify user can successfully create a new expense transaction

**Steps**:
1. Open application
2. Navigate to Add Transaction screen
3. Select transaction type as "Expense"
4. Enter valid amount (e.g., 150)
5. Select a category (e.g., Food)
6. Accept default date and time
7. Submit transaction

**Expected Result**: Transaction is saved successfully, user returns to Home screen, new expense transaction appears in list, balance decreases by entered amount

---

#### TC-F1-003: Add Transaction with Custom Date and Note
**Objective**: Verify user can create transaction with custom date and optional note

**Steps**:
1. Open application
2. Navigate to Add Transaction screen
3. Select transaction type as "Expense"
4. Enter valid amount (e.g., 200)
5. Select a category
6. Select custom date (e.g., yesterday)
7. Enter note text (e.g., "Lunch with team")
8. Submit transaction

**Expected Result**: Transaction is saved with specified date and note, appears correctly in transaction list

---

#### TC-F1-004: Add Transaction - Missing Amount
**Objective**: Verify system validates required amount field

**Steps**:
1. Open application
2. Navigate to Add Transaction screen
3. Select transaction type
4. Leave amount field empty
5. Select a category
6. Attempt to submit transaction

**Expected Result**: System displays validation error, transaction is not saved, user remains on Add Transaction screen

---

#### TC-F1-005: Add Transaction - Invalid Amount (Zero)
**Objective**: Verify system rejects zero amount

**Steps**:
1. Open application
2. Navigate to Add Transaction screen
3. Select transaction type
4. Enter amount as 0
5. Select a category
6. Attempt to submit transaction

**Expected Result**: System displays validation error indicating amount must be greater than zero, transaction is not saved

---

#### TC-F1-006: Add Transaction - Invalid Amount (Negative)
**Objective**: Verify system rejects negative amount

**Steps**:
1. Open application
2. Navigate to Add Transaction screen
3. Select transaction type
4. Enter negative amount (e.g., -100)
5. Select a category
6. Attempt to submit transaction

**Expected Result**: System displays validation error, transaction is not saved

---

#### TC-F1-007: Add Transaction - Missing Category
**Objective**: Verify system validates required category field

**Steps**:
1. Open application
2. Navigate to Add Transaction screen
3. Select transaction type
4. Enter valid amount
5. Do not select any category
6. Attempt to submit transaction

**Expected Result**: System displays validation error, transaction is not saved

---

#### TC-F1-008: Add Transaction - Very Large Amount
**Objective**: Verify system handles boundary value for amount

**Steps**:
1. Open application
2. Navigate to Add Transaction screen
3. Select transaction type
4. Enter very large amount (e.g., 999999999)
5. Select a category
6. Submit transaction

**Expected Result**: System either accepts and saves transaction correctly, or displays appropriate error if amount exceeds system limit

---

#### TC-F1-009: Add Transaction - Future Date
**Objective**: Verify system allows or restricts future dated transactions

**Steps**:
1. Open application
2. Navigate to Add Transaction screen
3. Select transaction type
4. Enter valid amount
5. Select a category
6. Select future date (e.g., tomorrow)
7. Submit transaction

**Expected Result**: System behavior depends on business rules - either accepts future date or displays validation error

---

### Flow 2: Edit Transaction

#### TC-F2-001: Edit Transaction Amount - Happy Path
**Objective**: Verify user can successfully modify transaction amount

**Steps**:
1. Open application with existing transactions
2. Select a transaction from list
3. Modify amount to new valid value
4. Submit changes

**Expected Result**: Transaction is updated with new amount, user returns to Home screen, balance is recalculated correctly

---

#### TC-F2-002: Edit Transaction Category
**Objective**: Verify user can change transaction category

**Steps**:
1. Open application with existing transactions
2. Select a transaction from list
3. Change category to different option
4. Submit changes

**Expected Result**: Transaction is updated with new category, changes reflect in transaction list and statistics

---

#### TC-F2-003: Edit Transaction Date
**Objective**: Verify user can modify transaction date

**Steps**:
1. Open application with existing transactions
2. Select a transaction from list
3. Change date to different valid date
4. Submit changes

**Expected Result**: Transaction is updated with new date, transaction appears in correct chronological position in list

---

#### TC-F2-004: Edit Transaction Note
**Objective**: Verify user can add or modify note

**Steps**:
1. Open application with existing transactions
2. Select a transaction without note
3. Add note text
4. Submit changes

**Expected Result**: Transaction is updated with note, note is visible in transaction details

---

#### TC-F2-005: Edit Transaction - Invalid Amount
**Objective**: Verify validation during edit operation

**Steps**:
1. Open application with existing transactions
2. Select a transaction from list
3. Change amount to invalid value (e.g., 0 or negative)
4. Attempt to submit changes

**Expected Result**: System displays validation error, original transaction data remains unchanged

---

#### TC-F2-006: Edit Multiple Fields Simultaneously
**Objective**: Verify user can modify multiple transaction fields at once

**Steps**:
1. Open application with existing transactions
2. Select a transaction from list
3. Change amount, category, and note
4. Submit changes

**Expected Result**: All modified fields are updated correctly, balance and statistics reflect changes

---

#### TC-F2-007: Edit Transaction - No Changes Made
**Objective**: Verify system handles submission without modifications

**Steps**:
1. Open application with existing transactions
2. Select a transaction from list
3. Do not modify any fields
4. Submit

**Expected Result**: System returns to Home screen without error, transaction data remains unchanged

---

### Flow 3: Delete Transaction

#### TC-F3-001: Delete Transaction - Happy Path
**Objective**: Verify user can successfully delete a transaction

**Steps**:
1. Open application with existing transactions
2. Select a transaction from list
3. Initiate delete action
4. Confirm deletion in popup

**Expected Result**: Transaction is removed from database, user returns to Home screen, transaction no longer appears in list, balance is recalculated

---

#### TC-F3-002: Delete Transaction - Cancel Deletion
**Objective**: Verify user can cancel delete operation

**Steps**:
1. Open application with existing transactions
2. Select a transaction from list
3. Initiate delete action
4. Cancel deletion in confirmation popup

**Expected Result**: Transaction is not deleted, user remains on Detail screen or returns to Home screen, transaction still exists in list

---

#### TC-F3-003: Delete Income Transaction - Balance Update
**Objective**: Verify balance decreases when income transaction is deleted

**Steps**:
1. Open application with existing income transaction
2. Note current balance
3. Select income transaction
4. Delete transaction and confirm

**Expected Result**: Balance decreases by deleted income amount, transaction list updates correctly

---

#### TC-F3-004: Delete Expense Transaction - Balance Update
**Objective**: Verify balance increases when expense transaction is deleted

**Steps**:
1. Open application with existing expense transaction
2. Note current balance
3. Select expense transaction
4. Delete transaction and confirm

**Expected Result**: Balance increases by deleted expense amount, transaction list updates correctly

---

#### TC-F3-005: Delete Last Transaction
**Objective**: Verify system handles deletion of only remaining transaction

**Steps**:
1. Open application with single transaction
2. Select the transaction
3. Delete transaction and confirm

**Expected Result**: Transaction is deleted, Home screen shows empty state or zero balance, no errors occur

---

### Flow 4: View Default Categories

#### TC-F4-001: View Default Categories - Happy Path
**Objective**: Verify default categories are displayed correctly

**Steps**:
1. Open application
2. Navigate to Add Transaction screen
3. Open category dropdown

**Expected Result**: System displays default category list including Food, Travel, Shopping, and other predefined categories

---

#### TC-F4-002: View Categories on Edit Screen
**Objective**: Verify categories are accessible during edit operation

**Steps**:
1. Open application with existing transaction
2. Select transaction to edit
3. Open category dropdown

**Expected Result**: System displays complete category list including defaults and custom categories

---

#### TC-F4-003: View Categories - First Time User
**Objective**: Verify default categories exist for new users

**Steps**:
1. Open application for first time (no data)
2. Navigate to Add Transaction screen
3. Open category dropdown

**Expected Result**: System displays default categories even with no prior usage

---

### Flow 5: Create New Category

#### TC-F5-001: Create New Category - Happy Path
**Objective**: Verify user can successfully create custom category

**Steps**:
1. Navigate to Add Transaction screen
2. Open category dropdown
3. Select "Add new category" option
4. Enter unique category name (e.g., "Utilities")
5. Submit category

**Expected Result**: Category is saved to database, user returns to previous screen, new category appears in dropdown list

---

#### TC-F5-002: Create Category - Duplicate Name
**Objective**: Verify system prevents duplicate category names

**Steps**:
1. Navigate to Add Transaction screen
2. Open category dropdown
3. Select "Add new category" option
4. Enter name of existing category (e.g., "Food")
5. Attempt to submit

**Expected Result**: System displays validation error indicating duplicate name, category is not saved

---

#### TC-F5-003: Create Category - Empty Name
**Objective**: Verify system validates required category name

**Steps**:
1. Navigate to Add Transaction screen
2. Open category dropdown
3. Select "Add new category" option
4. Leave name field empty
5. Attempt to submit

**Expected Result**: System displays validation error, category is not saved

---

#### TC-F5-004: Create Category - Whitespace Only
**Objective**: Verify system rejects invalid category names

**Steps**:
1. Navigate to Add Transaction screen
2. Open category dropdown
3. Select "Add new category" option
4. Enter only whitespace characters
5. Attempt to submit

**Expected Result**: System displays validation error, category is not saved

---

#### TC-F5-005: Create Category - Very Long Name
**Objective**: Verify system handles boundary value for category name length

**Steps**:
1. Navigate to Add Transaction screen
2. Open category dropdown
3. Select "Add new category" option
4. Enter very long category name (e.g., 100+ characters)
5. Attempt to submit

**Expected Result**: System either accepts name if within limit, or displays error if exceeds maximum length

---

#### TC-F5-006: Create Multiple Custom Categories
**Objective**: Verify user can create multiple custom categories

**Steps**:
1. Create first custom category successfully
2. Create second custom category with different name
3. Open category dropdown

**Expected Result**: Both custom categories appear in dropdown along with default categories

---

### Flow 6: Assign Category to Transaction

#### TC-F6-001: Assign Default Category - Happy Path
**Objective**: Verify user can assign default category to transaction

**Steps**:
1. Open Add Transaction screen
2. Open category dropdown
3. Select default category (e.g., "Food")
4. Continue with transaction save

**Expected Result**: Selected category is assigned to transaction, transaction saves successfully with category

---

#### TC-F6-002: Assign Custom Category
**Objective**: Verify user can assign custom category to transaction

**Steps**:
1. Create custom category first
2. Open Add Transaction screen
3. Open category dropdown
4. Select custom category
5. Continue with transaction save

**Expected Result**: Custom category is assigned to transaction, transaction saves successfully

---

#### TC-F6-003: Change Category Selection
**Objective**: Verify user can change category before saving

**Steps**:
1. Open Add Transaction screen
2. Open category dropdown and select category A
3. Open category dropdown again and select category B
4. Continue with transaction save

**Expected Result**: Transaction is saved with category B (most recent selection)

---

#### TC-F6-004: Assign Category During Edit
**Objective**: Verify category can be changed during edit operation

**Steps**:
1. Open existing transaction with category A
2. Open category dropdown
3. Select category B
4. Submit changes

**Expected Result**: Transaction is updated with category B, statistics reflect new category assignment

---

### Flow 7: View Pie Chart

#### TC-F7-001: View Pie Chart - Happy Path
**Objective**: Verify pie chart displays expense distribution correctly

**Steps**:
1. Open application with multiple expense transactions across different categories
2. Navigate to Statistics tab
3. Ensure Pie Chart is selected

**Expected Result**: Pie chart renders showing expense distribution by category, each category has proportional slice

---

#### TC-F7-002: View Pie Chart - No Data
**Objective**: Verify system handles empty data state

**Steps**:
1. Open application with no transactions
2. Navigate to Statistics tab

**Expected Result**: System displays empty state message or blank chart, no errors occur

---

#### TC-F7-003: View Pie Chart - Single Category
**Objective**: Verify chart displays correctly with single category

**Steps**:
1. Open application with transactions in only one category
2. Navigate to Statistics tab

**Expected Result**: Pie chart shows single slice representing 100% of expenses

---

#### TC-F7-004: View Pie Chart - Income Only
**Objective**: Verify chart behavior with only income transactions

**Steps**:
1. Open application with only income transactions (no expenses)
2. Navigate to Statistics tab

**Expected Result**: System displays appropriate message or empty chart since pie chart shows expense distribution

---

#### TC-F7-005: View Pie Chart After Adding Transaction
**Objective**: Verify chart updates dynamically

**Steps**:
1. Navigate to Statistics tab and view current pie chart
2. Add new expense transaction in different category
3. Return to Statistics tab

**Expected Result**: Pie chart updates to include new transaction data, proportions recalculate correctly

---

### Flow 8: View Bar Chart

#### TC-F8-001: View Bar Chart - Happy Path
**Objective**: Verify bar chart displays income/expense over time

**Steps**:
1. Open application with transactions across multiple time periods
2. Navigate to Statistics screen
3. Select Bar Chart option

**Expected Result**: Bar chart renders showing income and expense data aggregated by time period

---

#### TC-F8-002: View Bar Chart - No Data
**Objective**: Verify system handles empty data state

**Steps**:
1. Open application with no transactions
2. Navigate to Statistics screen
3. Select Bar Chart option

**Expected Result**: System displays empty state or blank chart, no errors occur

---

#### TC-F8-003: View Bar Chart - Single Period
**Objective**: Verify chart displays correctly with data in single time period

**Steps**:
1. Open application with all transactions in same day/week/month
2. Navigate to Statistics screen
3. Select Bar Chart option

**Expected Result**: Bar chart shows single bar or period with aggregated data

---

#### TC-F8-004: View Bar Chart - Income and Expense Comparison
**Objective**: Verify chart distinguishes between income and expense

**Steps**:
1. Open application with both income and expense transactions
2. Navigate to Statistics screen
3. Select Bar Chart option

**Expected Result**: Bar chart clearly differentiates income vs expense, possibly with different colors or grouped bars

---

### Flow 9: Toggle Chart Type

#### TC-F9-001: Toggle from Pie to Bar Chart
**Objective**: Verify user can switch from pie to bar chart

**Steps**:
1. Navigate to Statistics screen (Pie Chart displayed by default)
2. Activate chart type toggle to Bar

**Expected Result**: Display switches to Bar Chart, data updates accordingly

---

#### TC-F9-002: Toggle from Bar to Pie Chart
**Objective**: Verify user can switch from bar to pie chart

**Steps**:
1. Navigate to Statistics screen with Bar Chart displayed
2. Activate chart type toggle to Pie

**Expected Result**: Display switches to Pie Chart, data updates accordingly

---

#### TC-F9-003: Toggle Multiple Times
**Objective**: Verify toggle works consistently with repeated use

**Steps**:
1. Navigate to Statistics screen
2. Toggle to Bar Chart
3. Toggle back to Pie Chart
4. Toggle to Bar Chart again

**Expected Result**: Each toggle switches chart type correctly, no errors or performance issues

---

#### TC-F9-004: Toggle with No Data
**Objective**: Verify toggle works in empty state

**Steps**:
1. Open application with no transactions
2. Navigate to Statistics screen
3. Toggle between chart types

**Expected Result**: Toggle switches between chart types, both show empty state appropriately

---

### Flow 10: Filter by Date Range

#### TC-F10-001: Filter by Custom Date Range - Happy Path
**Objective**: Verify user can filter transactions by custom date range

**Steps**:
1. Open application with transactions across multiple dates
2. Select filter action
3. Select start date (e.g., 7 days ago)
4. Select end date (e.g., today)
5. Apply filter

**Expected Result**: Transaction list and charts update to show only data within specified range

---

#### TC-F10-002: Filter - Start Date After End Date
**Objective**: Verify system validates date range logic

**Steps**:
1. Open application
2. Select filter action
3. Select start date (e.g., today)
4. Select end date (e.g., yesterday)
5. Attempt to apply filter

**Expected Result**: System displays validation error, filter is not applied

---

#### TC-F10-003: Filter - Same Start and End Date
**Objective**: Verify system handles single day filter

**Steps**:
1. Open application
2. Select filter action
3. Select same date for start and end
4. Apply filter

**Expected Result**: System displays transactions from selected date only

---

#### TC-F10-004: Filter - No Data in Range
**Objective**: Verify system handles empty result set

**Steps**:
1. Open application with transactions
2. Select filter action
3. Select date range with no transactions
4. Apply filter

**Expected Result**: System displays empty state, no transactions shown, charts show no data

---

#### TC-F10-005: Filter - Very Wide Date Range
**Objective**: Verify system handles large data sets

**Steps**:
1. Open application with many transactions
2. Select filter action
3. Select very wide date range (e.g., entire year)
4. Apply filter

**Expected Result**: System loads and displays all transactions within range, performance remains acceptable

---

#### TC-F10-006: Clear Date Range Filter
**Objective**: Verify user can remove date filter

**Steps**:
1. Apply custom date range filter
2. Clear or reset filter

**Expected Result**: System displays all transactions regardless of date, charts update to show complete data

---

### Flow 11: Quick Filter

#### TC-F11-001: Apply "Today" Quick Filter
**Objective**: Verify Today filter shows current day transactions

**Steps**:
1. Open application with transactions from multiple days
2. Select "Today" quick filter option

**Expected Result**: System displays only transactions from current date, charts update accordingly

---

#### TC-F11-002: Apply "This Week" Quick Filter
**Objective**: Verify This Week filter shows current week transactions

**Steps**:
1. Open application with transactions from multiple weeks
2. Select "This Week" quick filter option

**Expected Result**: System displays only transactions from current week, charts update accordingly

---

#### TC-F11-003: Apply "This Month" Quick Filter
**Objective**: Verify This Month filter shows current month transactions

**Steps**:
1. Open application with transactions from multiple months
2. Select "This Month" quick filter option

**Expected Result**: System displays only transactions from current month, charts update accordingly

---

#### TC-F11-004: Quick Filter - No Data in Period
**Objective**: Verify system handles empty result for quick filter

**Steps**:
1. Open application with no transactions today
2. Select "Today" quick filter option

**Expected Result**: System displays empty state, no errors occur

---

#### TC-F11-005: Switch Between Quick Filters
**Objective**: Verify user can change quick filter selection

**Steps**:
1. Apply "Today" quick filter
2. Switch to "This Week" quick filter
3. Switch to "This Month" quick filter

**Expected Result**: Each filter change updates display correctly, showing appropriate date range data

---

#### TC-F11-006: Quick Filter After Custom Range
**Objective**: Verify quick filter overrides custom date range

**Steps**:
1. Apply custom date range filter
2. Select quick filter option (e.g., "Today")

**Expected Result**: Quick filter replaces custom range, displays data for selected quick filter period

---

### Flow 12: Persist Filter State

#### TC-F12-001: Persist Custom Date Range Filter
**Objective**: Verify custom date filter persists across sessions

**Steps**:
1. Apply custom date range filter
2. Close application
3. Reopen application

**Expected Result**: Application loads with previously selected date range filter active, displays filtered data

---

#### TC-F12-002: Persist Quick Filter Selection
**Objective**: Verify quick filter persists across sessions

**Steps**:
1. Apply quick filter (e.g., "This Week")
2. Close application
3. Reopen application

**Expected Result**: Application loads with "This Week" filter active, displays current week data

---

#### TC-F12-003: Persist Filter - No Filter Applied
**Objective**: Verify system handles no filter state

**Steps**:
1. Open application without applying any filter
2. Close application
3. Reopen application

**Expected Result**: Application loads showing all transactions (no filter applied)

---

#### TC-F12-004: Persist Filter After Multiple Changes
**Objective**: Verify most recent filter state is saved

**Steps**:
1. Apply "Today" filter
2. Change to "This Month" filter
3. Close application
4. Reopen application

**Expected Result**: Application loads with "This Month" filter active (last applied filter)

---

#### TC-F12-005: Persist Filter - Date Boundary Change
**Objective**: Verify persisted quick filter updates to current date context

**Steps**:
1. Apply "Today" quick filter on Day 1
2. Close application
3. Reopen application on Day 2

**Expected Result**: "Today" filter is still active but shows Day 2 transactions (filter type persists, date range updates to current context)

---

#### TC-F12-006: Persist Filter After Data Changes
**Objective**: Verify filter state persists even when underlying data changes

**Steps**:
1. Apply date range filter
2. Add new transaction within filter range
3. Close application
4. Reopen application

**Expected Result**: Filter remains active, new transaction appears in filtered view if within range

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
