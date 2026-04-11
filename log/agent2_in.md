# AGENT_1_OUT.md

## Flow Normalization Output

### Flow 1: Add Transaction (Income / Expense)
**Source**: BIG FEATURE 1 > FLOW 1  
**Description**: User creates a new income or expense transaction

**Steps**:
1. User opens application
2. System displays Home screen with transaction list
3. User selects add transaction action
4. System displays Add Transaction screen
5. User selects transaction type (Income or Expense)
6. User enters amount value
7. User selects category
8. User selects date and time (system defaults to current time if not specified)
9. User enters note (optional)
10. User submits transaction
11. System validates input data
12. System saves transaction to database if valid
13. System navigates to Home screen
14. System updates transaction list and balance display

---

### Flow 2: Edit Transaction
**Source**: BIG FEATURE 1 > FLOW 2  
**Description**: User modifies existing transaction information

**Steps**:
1. User opens application
2. User selects a transaction from Home screen
3. System displays Detail/Edit screen
4. User modifies transaction information (amount, category, date, or note)
5. User submits changes
6. System validates input data
7. System updates transaction in database
8. System navigates to Home screen
9. System updates transaction list display

---

### Flow 3: Delete Transaction
**Source**: BIG FEATURE 1 > FLOW 3  
**Description**: User removes a transaction from the system

**Steps**:
1. User opens application
2. User selects a transaction from Home screen
3. System displays Detail screen
4. User initiates delete action
5. System displays confirmation popup
6. User confirms deletion
7. System removes transaction from database
8. System navigates to Home screen
9. System updates transaction list and balance display

---

### Flow 4: View Default Categories
**Source**: BIG FEATURE 2 > FLOW 4  
**Description**: User views predefined category list

**Steps**:
1. User opens application
2. User navigates to Add/Edit Transaction screen
3. User opens category dropdown
4. System displays default category list (Food, Travel, Shopping, etc.)

---

### Flow 5: Create New Category
**Source**: BIG FEATURE 2 > FLOW 5  
**Description**: User creates a custom category

**Steps**:
1. User navigates to Add/Edit Transaction screen
2. User opens category dropdown
3. User selects "Add new category" option
4. System displays create category screen
5. User enters category name
6. User submits category
7. System validates category name (checks for duplicates)
8. System saves category to database
9. System navigates to previous screen
10. System displays new category in dropdown list

---

### Flow 6: Assign Category to Transaction
**Source**: BIG FEATURE 2 > FLOW 6  
**Description**: User associates a category with a transaction

**Steps**:
1. User opens Add/Edit Transaction screen
2. User opens category dropdown
3. User selects a category
4. System assigns category to transaction
5. User continues with transaction save process

---

### Flow 7: View Pie Chart
**Source**: BIG FEATURE 3 > FLOW 7  
**Description**: User views expense distribution by category

**Steps**:
1. User opens application
2. User navigates to Statistics tab
3. System loads transaction data
4. System groups data by category
5. System renders Pie Chart visualization
6. User views chart display

---

### Flow 8: View Bar Chart
**Source**: BIG FEATURE 3 > FLOW 8  
**Description**: User views income/expense over time

**Steps**:
1. User is on Statistics screen
2. User selects Bar Chart option
3. System aggregates data by time period
4. System renders Bar Chart visualization
5. User views chart display

---

### Flow 9: Toggle Chart Type
**Source**: BIG FEATURE 3 > FLOW 9  
**Description**: User switches between chart visualization types

**Steps**:
1. User is on Statistics screen
2. User activates chart type toggle (Pie ↔ Bar)
3. System switches chart type
4. System updates UI with selected chart type

---

### Flow 10: Filter by Date Range
**Source**: BIG FEATURE 4 > FLOW 10  
**Description**: User filters transactions by custom date range

**Steps**:
1. User opens application
2. User selects filter action
3. System displays filter screen
4. User selects start date
5. User selects end date
6. User applies filter
7. System queries data within specified range
8. System updates transaction list and chart displays

---

### Flow 11: Quick Filter
**Source**: BIG FEATURE 4 > FLOW 11  
**Description**: User applies predefined time period filters

**Steps**:
1. User opens application
2. User selects quick filter option (Today, This Week, or This Month)
3. System maps selection to corresponding date range
4. System queries data for selected period
5. System updates transaction list and chart displays

---

### Flow 12: Persist Filter State
**Source**: BIG FEATURE 4 > FLOW 12  
**Description**: System maintains filter selection across sessions

**Steps**:
1. User applies any filter
2. System saves filter state to local storage
3. User closes application
4. User reopens application
5. System loads saved filter state
6. System displays data according to previous filter selection