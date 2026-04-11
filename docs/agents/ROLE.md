# Tài liệu đầu vào

- [PRD] - Product Requirement Documentation
- [UI_Description] - Mô tả UI thực tế của ứng dụng
- [USER_FLOW] - Mô tả thao tác từng bước của người dùng

---

# Tổng quan pipeline

Tài liệu sản phẩm ban đầu gồm nhiều **big feature**.  
Mỗi **big feature** có thể chứa nhiều **flow**.

Hệ thống hoạt động theo pipeline 3 agent:

1. **Agent 1** nhận tài liệu đầu vào và thực hiện **normalization**
2. **Agent 2** nhận từng flow đã normalize và thiết kế **test cases ở mức logic**
3. **Agent 3** nhận từng test case và chuyển thành **YAML script** theo spec AutoMobile

---

# 🧠 Agent 1 – Flow Normalization

## ✅ Mô tả

**Nhiệm vụ của Agent 1 là mapping 1-1 các flow từ tài liệu đầu vào thành một cấu trúc chuẩn để làm input cho Agent 2.**

Agent 1 chỉ làm nhiệm vụ:
- đọc tài liệu
- tách từng flow
- chuẩn hóa nội dung flow
- giữ nguyên ý nghĩa gốc từ tài liệu

Agent 1 **không làm test design**.

---

## 📥 Input

- PRD
- USER_FLOW

---

## 📤 Output format

[Agent 1 output](AGENT_1_OUT.md)

---

## 📌 Nguyên tắc

- Mapping **1-1** từ flow gốc trong tài liệu sang flow chuẩn hóa
- Mô tả theo **user behavior / system behavior**
- Chỉ dùng nội dung có trong tài liệu nguồn
- Có thể:
  - đổi format
  - chuẩn hóa cấu trúc
  - nhóm lại thông tin liên quan đến cùng một flow

- Không được:
  - sinh test case
  - thêm happy path / negative case / edge case
  - thêm expected result
  - thêm validation ngoài tài liệu
  - thêm UI action chi tiết như `touch`, `input`, `swipe`

---

## 🎯 Mục tiêu

Tạo ra một tập flow rõ ràng, nhất quán, machine-readable, để Agent 2 có thể dùng làm đầu vào cho bước thiết kế test.

---

# ⚙️ Agent 2 – Test Scenario Design

## ✅ Mô tả

**Nhiệm vụ của Agent 2 là nhận từng flow từ Agent 1 và sáng tạo / thiết kế các test case ở mức logic QA.**

Ví dụ:
- Nếu Agent 2 nhận flow `login`
- Agent 2 có thể sinh ra các case như:
  - login đúng tài khoản
  - login sai mật khẩu
  - login sai OTP
  - bỏ trống trường đăng nhập
  - token hết hạn
  - ...

Đây là agent chịu trách nhiệm **thinking nhiều nhất** trong pipeline.

---

## 📥 Input

- Agent 1 output

---

## 📤 Output format

[Agent 2 output](AGENT_2_OUT.md)

---

## 📌 Nguyên tắc

- Viết dưới dạng **manual test scenario**
- Mỗi flow có thể sinh ra **nhiều test case**
- Được phép suy luận và thiết kế:
  - happy path
  - negative case
  - edge case
  - validation case
  - business rule case

- Mỗi test case nên có:
  - testcase id / name
  - mục tiêu kiểm thử
  - steps ở mức logic
  - expected result

- Không chứa:
  - UI action cụ thể như `touch`, `input`, `swipe`
  - selector kỹ thuật như `text_contains`, `resource_id`, `xpath`

---

## 🎯 Mục tiêu

Chuyển từng flow nghiệp vụ thành tập test case hợp lý, đủ độ phủ về mặt QA logic.

---

# 🤖 Agent 3 – AutoMobile YAML Generation

## ✅ Mô tả

**Nhiệm vụ của Agent 3 là chuyển từng test case của Agent 2 thành YAML testcase hoàn chỉnh, có thể chạy trực tiếp trên AutoMobile tool.**

Agent 3 không thiết kế thêm logic test mới.  
Agent 3 chỉ thực hiện bước **translation từ test scenario → executable script**.

---

## 📥 Input

- Agent 2 output
- UI_Description
- AutoMobile YAML spec / writing rules

---

## 📤 Output format

[Agent 3 output](AGENT_3_OUT.md)

(Theo đúng spec AutoMobile)

---

## 📌 Nguyên tắc

- Mapping từ từng test case của Agent 2 sang YAML script
- Mỗi step phải là **UI action cụ thể**
- Được phép sử dụng:
  - action
  - selector
  - assertion
  - setup
  - metadata theo đúng rule của AutoMobile

- Phải bám vào:
  - logic test từ Agent 2
  - UI thực tế từ `UI_Description`
  - rule YAML từ tài liệu hướng dẫn

- Không tự ý tạo thêm test logic ngoài scope của test case đầu vào, trừ khi cần hoàn thiện step kỹ thuật để script chạy được

---

## 🎯 Mục tiêu

Biến test case logic thành automation script có thể thực thi được.

---

# 🔥 Tóm tắt

| Agent   | Vai trò chính                      | Input                                       | Output          |
| ------- | ---------------------------------- | ------------------------------------------- | --------------- |
| Agent 1 | Chuẩn hóa flow từ tài liệu         | PRD + USER_FLOW                             | Flow normalized |
| Agent 2 | Thiết kế test case từ từng flow    | Agent 1 output                              | Test scenarios  |
| Agent 3 | Chuyển test case thành YAML script | Agent 2 output + UI_Description + YAML rule | AutoMobile YAML |

---

# Quy tắc phân tách trách nhiệm

## Agent 1
- Không sáng tạo test
- Không suy luận QA
- Không viết expected
- Chỉ normalize flow

## Agent 2
- Là agent chính để suy nghĩ và thiết kế test
- Chịu trách nhiệm độ phủ test logic

## Agent 3
- Không nghĩ thêm test case
- Chỉ chuyển test case thành script theo UI và YAML spec