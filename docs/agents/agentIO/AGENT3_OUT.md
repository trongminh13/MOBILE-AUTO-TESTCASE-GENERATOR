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

steps:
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

setup:
  setup_app: true
  package: "com.expensetracker.app"

steps:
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

setup:
  setup_app: true
  package: "com.expensetracker.app"

steps:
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

setup:
  setup_app: true
  package: "com.expensetracker.app"

steps:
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
