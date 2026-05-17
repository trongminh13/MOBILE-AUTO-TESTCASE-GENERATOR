# Pipeline Artifact Versioning — Design Document

## 1. Bối cảnh hệ thống

Hệ thống A20 có một AI pipeline 3 bước xử lý tài liệu spec thành automation test:

```mermaid
flowchart LR
    DOC[📄 Document] --> A1[Agent 1\nExtract Flows]
    A1 --> B1[Agent 2\nGenerate Scenarios]
    B1 --> C1[Agent 3\nGenerate YAML]
```

Mỗi agent **tiêu thụ output của agent trước** làm input. Pipeline chạy tuần tự.

---

## 2. Hai tính năng hiện có

### Tính năng 1 — Auto-propagation

Khi user bấm chạy Agent 2, hệ thống tự động lấy output mới nhất của Agent 1 làm input.

### Tính năng 2 — HITL (Human-in-the-Loop)

Sau khi agent chạy xong, user có thể chọn một phần hoặc toàn bộ output để **chạy lại** với điều chỉnh.

```mermaid
flowchart LR
    A1 --> B1 --> C1
    A1 -->|HITL rerun| A2
    B1 -->|HITL rerun| B2
```

---

## 3. Vấn đề — Conflict giữa 2 tính năng

### Scenario gây conflict

```mermaid
sequenceDiagram
    participant User
    participant A as Agent 1
    participant B as Agent 2
    participant C as Agent 3

    User->>A: Run A1
    A-->>User: Output A1 ✅
    User->>B: Run B1 (dùng A1)
    B-->>User: Output B1 ✅
    User->>C: Run C1 (dùng B1)
    C-->>User: Output C1 ✅

    Note over User,C: Happy case — pipeline hoàn chỉnh

    User->>A: HITL rerun → A2
    A-->>User: Output A2 ✅

    User->>B: Muốn chạy tiếp...
    Note over B: ❓ Dùng A1 hay A2?<br/>B1 đang bám vào A1<br/>Hệ thống không biết phải làm gì
```

### Hệ quả nếu không xử lý

```mermaid
flowchart TD
    A1 --> B1 --> C1
    A2 --> B1
    B1 --> C2

    style B1 fill:#ff9999,stroke:#cc0000
    style C2 fill:#ffcccc,stroke:#cc0000

    note1["❌ C2 được tạo từ B1\nB1 lại được tạo từ A1\nNhưng A active là A2\n→ Inconsistent lineage"]
```

**Vấn đề tương tự xảy ra ở mọi điểm trong pipeline:**

- Document v1 → v2: Agent 1 đang bám vào doc cũ
- Agent 1 HITL: Agent 2 không biết có input mới
- Agent 2 HITL: Agent 3 không biết có input mới

---

## 4. Phân tích nguyên nhân gốc rễ

Hệ thống hiện tại ngầm định **một timeline tuyến tính duy nhất**. Không có cơ chế theo dõi *"run này được tạo từ version nào của upstream"*.

```mermaid
flowchart LR
    subgraph Hiện tại
        A1 --> B1 --> C1
        A2 -.->|"Hệ thống không track\nmối quan hệ này"| B1
    end
```

---

## 5. Nguyên lý giải pháp — Content-Addressed Pipeline

### 5.1 Học từ Git

Git giải quyết bài toán tương tự trong quản lý source code:

| Git                   | A20 Pipeline                          |
| --------------------- | ------------------------------------- |
| File content          | Agent output (flows, scenarios, YAML) |
| SHA commit hash       | Content hash của artifact             |
| Commit                | Agent run                             |
| Parent commit         | Source run (dựa trên run nào)         |
| Dirty working tree    | Stale state                           |
| `git status`          | Staleness check                       |
| Must pull before push | Must reconcile before advance         |

### 5.2 Nguyên lý cốt lõi: Content Hash

**Thay vì hỏi:** *"Cái này mới hơn cái kia không?"* (timestamp — không đủ)

**Hỏi:** *"Nội dung input của tôi có còn giống với nội dung lúc tôi được tạo không?"* (content hash)

```
SHA256("flows json content v1") = "def456"
SHA256("flows json content v1") = "def456"  ✅ giống → không stale
SHA256("flows json content v2") = "xyz999"  ❌ khác  → stale
```

**Tính chất:**

- Cùng nội dung → luôn ra cùng hash (deterministic)
- Khác 1 ký tự → hash hoàn toàn khác
- Chạy lại A1 cho ra output giống hệt → B1 **không stale** → tiết kiệm credits

### 5.3 Mỗi run lưu "dấu vân tay" của input

```mermaid
flowchart LR
    subgraph A1_run["A1 Run"]
        ai["input_hash: abc123\noutput_hash: def456"]
    end
    subgraph B1_run["B1 Run"]
        bi["input_hash: def456\noutput_hash: ghi789"]
    end
    subgraph C1_run["C1 Run"]
        ci["input_hash: ghi789\noutput_hash: jkl012"]
    end

    A1_run --> B1_run --> C1_run
```

### 5.4 Staleness check

```mermaid
flowchart TD
    check["Staleness Check cho B1"]
    q1{"B1.input_hash\n==\nA_active.output_hash?"}
    up["UP-TO-DATE ✅"]
    st["STALE ❌"]

    check --> q1
    q1 -->|Có| up
    q1 -->|Không| st
```

---

## 6. Hai Lineage — Không cross

### 6.1 Khi A2 được tạo, pipeline fork thành 2 lineage

```mermaid
gitGraph
   commit id: "Document v1"
   commit id: "A1"
   commit id: "B1"
   commit id: "C1"
   branch hitl-a2
   checkout hitl-a2
   commit id: "A2 (HITL)"
   commit id: "B2 (rerun)"
   commit id: "C2 (rerun)"
```

### 6.2 Quy tắc cứng: Không thể cross lineage

```mermaid
flowchart TD
    A1 --> B1 --> C1
    A2 --> B2 --> C2

    A2 -. "❌ KHÔNG ĐƯỢC" .-> B1
    B1 -. "❌ KHÔNG ĐƯỢC" .-> C2

    style A2 fill:#90EE90
    style B2 fill:#90EE90
    style C2 fill:#90EE90
```

> Tương đương Git: không thể `git push` khi đang behind remote — phải reconcile trước.

---

## 7. Giải pháp: Draft → Commit model

### 7.0 Quy tắc nền tảng: "Active version"

> **Auto-propagation chỉ nhìn thấy `committed` version mới nhất.**
> `draft` hoàn toàn vô hình với downstream agents.

Đây là cơ chế giải quyết conflict gốc:

```mermaid
flowchart LR
    A1c["A1\ncommitted ✅\n= ACTIVE"]
    A2d["A2\ndraft 🔄\n= INVISIBLE"]
    B["Agent 2\nRun Agent 2\n→ dùng A1"]

    A1c -->|"auto-propagation\nchỉ thấy committed"| B
    A2d -. "không tham gia" .-> B

    style A2d fill:#eeeeee,stroke:#aaaaaa,color:#aaaaaa
```

Khi user bấm **"Run Agent 2"**:

- A2 còn draft → Agent 2 dùng A1 (committed)
- A2 được commit → Agent 2 **bắt buộc** phải rerun với A2, không thể dùng A1

### 7.1 Hai giai đoạn của HITL

```mermaid
stateDiagram-v2
    [*] --> Draft: User HITL rerun

    Draft --> Draft: User tiếp tục chỉnh sửa
    Draft --> Committed: User bấm "Xác nhận version mới"
    Draft --> Discarded: User bấm "Bỏ, dùng lại version cũ"

    Committed --> [*]: Pipeline phải advance\nqua version mới
    Discarded --> [*]: Lineage cũ giữ nguyên active
```

**Draft** = `git add` (staged, chưa commit, có thể undo)
**Committed** = `git commit` (đã commit, downstream phải reconcile)

### 7.2 Sau khi Commit — Enforce không có skip

```mermaid
sequenceDiagram
    participant User
    participant A as Agent 1
    participant B as Agent 2
    participant C as Agent 3

    User->>A: HITL → A2 (Draft)
    User->>A: Xác nhận A2 (Commit)
    Note over A: A2 = active\nLineage 1 locked (read-only)

    User->>B: Mở Agent 2
    B-->>User: "⚠ Cần chạy lại với A2\nKhông có option skip"
    User->>B: Chạy B2
    B-->>User: B2 ✅

    User->>C: Mở Agent 3
    C-->>User: "⚠ Cần chạy lại với B2"
    User->>C: Chạy C2
    C-->>User: C2 ✅

    Note over A,C: Lineage 2: A2 → B2 → C2 hoàn chỉnh
```

---

## 8. Cache hit — tránh rerun thừa

Nếu HITL A cho ra output **giống hệt** A1 (wording thay đổi nhỏ, logic giữ nguyên):

```mermaid
flowchart LR
    A1["A1\noutput_hash: def456"]
    A2["A2 (HITL)\noutput_hash: def456"]
    B1["B1\ninput_hash: def456\n✅ Không stale!"]

    A1 --> B1
    A2 -->|"hash giống nhau\n→ B1 vẫn valid"| B1

    style B1 fill:#90EE90
```

→ Không tốn credits rerun B.

---

## 9. Áp dụng toàn pipeline — kể cả Document

Cùng một cơ chế, áp dụng nhất quán từ đầu:

```mermaid
flowchart LR
    subgraph Input
        DOC["📄 Document\nhash: abc123"]
    end
    subgraph L1["Lineage 1"]
        A1["A1\nin: abc123"] --> B1["B1\nin: def456"] --> C1["C1\nin: ghi789"]
    end
    subgraph Update
        DOC2["📄 Document v2\nhash: xyz999"]
    end
    subgraph L2["Lineage 2"]
        A2["A2\nin: xyz999"] --> B2["B2\nin: newABC"] --> C2["C2\nin: newDEF"]
    end

    DOC --> A1
    DOC2 --> A2

    style L2 fill:#e8f5e9
```

---

## 10. Schema thay đổi cần thiết

```sql
-- Thêm vào bảng tasks
ALTER TABLE tasks ADD COLUMN input_content_hash   VARCHAR(64);
ALTER TABLE tasks ADD COLUMN output_content_hash  VARCHAR(64);
ALTER TABLE tasks ADD COLUMN source_run_id        UUID REFERENCES tasks(id);
ALTER TABLE tasks ADD COLUMN version_status       VARCHAR(20)
    DEFAULT 'committed'
    CHECK (version_status IN ('draft', 'committed', 'discarded'));

-- Bảng theo dõi hash của document
CREATE TABLE document_snapshots (
    id           UUID PRIMARY KEY,
    project_id   UUID REFERENCES projects(id),
    content_hash VARCHAR(64) NOT NULL,
    created_at   TIMESTAMPTZ DEFAULT now()
);
```

---

## 11. Effort estimate

| Phase | Nội dung                                        | Effort   |
| ----- | ----------------------------------------------- | -------- |
| P1    | Schema migration (hash columns, version_status) | 0.5 ngày |
| P2    | Tính & lưu input/output hash khi agent run      | 1 ngày   |
| P3    | Staleness check API                             | 1 ngày   |
| P4    | Frontend: banner stale + block advance          | 1.5 ngày |
| P5    | Document hash tracking khi upload/update        | 1 ngày   |
| P6    | Draft/Commit UX cho HITL                        | 1 ngày   |
| P7    | Cache hit suggestion                            | 1 ngày   |

**MVP (P1–P4): ~4 ngày** — giải quyết conflict cốt lõi
**Full (P1–P6): ~6 ngày** — bao gồm document propagation + draft/commit UX
