### Hướng dẫn sử dụng Validation & Schema cho Fitness Tracker

Tài liệu này hướng dẫn cách cấu hình schema cho các trường trong `APP_CONFIG.fields` và cách dùng hàm kiểm tra `validateFields` để trả về thông điệp lỗi chi tiết theo từng trường.

### Vị trí các thành phần

- Khai báo schema: `src/config/template.js`
- Hàm validator: `src/utils/validation.js`
- Ví dụ tích hợp: `src/screens/AddItemScreen.js`, `src/screens/DetailScreen.js`

### Khai báo trường trong APP_CONFIG

Các trường được định nghĩa trong `APP_CONFIG.fields`. Thuộc tính chung hỗ trợ:

- `key` (string): khóa duy nhất của trường (bắt buộc)
- `label` (string): nhãn hiển thị cho người dùng
- `type` ("string" | "number" | "date" | "boolean")
- `required` (boolean): trường bắt buộc hay không
- `editable` (boolean): có cho phép chỉnh sửa trong form
- `list` (boolean): có hiển thị trong danh sách
- `placeholder` (string): gợi ý trong ô nhập
- `trim` (boolean): tự cắt khoảng trắng trước khi kiểm tra

Quy tắc theo kiểu dữ liệu:

- Với `string`: `minLength`, `maxLength`, `pattern` (RegExp)
- Với `number`: `min`, `max`
- Với `date` (định dạng `YYYY-MM-DD`): `minDate`, `maxDate` (định dạng `YYYY-MM-DD`)

Ví dụ khai báo trường:

```javascript
// src/config/template.js
export const APP_CONFIG = {
  storageKey: "APP_ITEMS",
  entity: { singularLabel: "Fitness", pluralLabel: "Fitness" },
  statusFieldKey: "completed",
  idFieldKey: "id",
  fields: [
    {
      key: "date",
      label: "Date",
      type: "date",
      required: true,
      placeholder: "YYYY-MM-DD",
      trim: true,
      // Ràng buộc tùy chọn:
      // minDate: "2024-01-01",
      // maxDate: "2026-12-31",
    },
    {
      key: "duration",
      label: "Duration",
      type: "number",
      required: true,
      placeholder: "Duration (minutes)",
      // Ràng buộc tùy chọn:
      // min: 1,
      // max: 300,
    },
    // ... các trường khác
  ],
};
```

### Kiểm tra dữ liệu với validateFields

Sử dụng validator dùng chung để kiểm tra một object theo schema (thường suy ra từ `APP_CONFIG.fields`).

```javascript
import { validateFields } from "../utils/validation";

// Tạo schema từ APP_CONFIG.fields (ví dụ)
const schema = Object.fromEntries(
  APP_CONFIG.fields
    .filter((f) => f.type !== "boolean" && f.editable !== false)
    .map((f) => [
      f.key,
      {
        required: !!f.required,
        type: f.type,
        min: typeof f.min === "number" ? f.min : undefined,
        max: typeof f.max === "number" ? f.max : undefined,
        minLength: typeof f.minLength === "number" ? f.minLength : undefined,
        maxLength: typeof f.maxLength === "number" ? f.maxLength : undefined,
        pattern: f.pattern,
        trim: !!f.trim,
        minDate: f.minDate,
        maxDate: f.maxDate,
      },
    ])
);

const result = validateFields(formData, schema);
if (!result.isValid) {
  // result.errors có dạng: { [fieldKey]: mãLỗiHoặcThôngĐiệp }
}
```

### Các mã lỗi trả về

Validator trả về mã lỗi để bạn map thành câu thông báo thân thiện:

- `required`
- `type:number`
- `pattern`
- `date`
- `min:<n>` / `max:<n>`
- `minLength:<n>` / `maxLength:<n>`
- `minDate:<YYYY-MM-DD>` / `maxDate:<YYYY-MM-DD>`
- hoặc chuỗi tùy chỉnh từ rule `custom`

Ví dụ hàm map lỗi:

```javascript
function buildErrorMessages(errors, inputFields) {
  const fieldMap = Object.fromEntries(inputFields.map((f) => [f.key, f]));
  return Object.entries(errors).map(([key, code]) => {
    const label = fieldMap[key]?.label || key;
    if (code === "required") return `${label} là bắt buộc.`;
    if (code === "type:number") return `${label} phải là số.`;
    if (code === "pattern") return `${label} không đúng định dạng.`;
    if (code === "date") return `${label} không hợp lệ (YYYY-MM-DD).`;
    if (typeof code === "string" && code.startsWith("min:"))
      return `${label} không nhỏ hơn ${code.split(":")[1]}.`;
    if (typeof code === "string" && code.startsWith("max:"))
      return `${label} không lớn hơn ${code.split(":")[1]}.`;
    if (typeof code === "string" && code.startsWith("minLength:"))
      return `${label} tối thiểu ${code.split(":")[1]} ký tự.`;
    if (typeof code === "string" && code.startsWith("maxLength:"))
      return `${label} tối đa ${code.split(":")[1]} ký tự.`;
    if (typeof code === "string" && code.startsWith("minDate:"))
      return `${label} không được trước ${code.split(":")[1]}.`;
    if (typeof code === "string" && code.startsWith("maxDate:"))
      return `${label} không được sau ${code.split(":")[1]}.`;
    return `${label}: ${String(code)}`;
  });
}
```

### Tích hợp trong màn hình (quy trình ví dụ)

1. Tạo `schema` từ `APP_CONFIG.fields` (như trên).
2. Khi bấm lưu/cập nhật, gọi `validateFields(form, schema)`.
3. Nếu không hợp lệ, map và hiển thị thông báo (Alert) hoặc hiển thị dưới từng ô nhập.
4. Nếu hợp lệ, chuẩn hóa dữ liệu rồi lưu (ví dụ: ép kiểu số với `Number()`).

```javascript
const result = validateFields(form, schema);
if (!result.isValid) {
  const messages = buildErrorMessages(result.errors, inputFields);
  Alert.alert("Lỗi", messages.join("\n"));
  return;
}

// Tiếp tục lưu: ép kiểu số, trim chuỗi, v.v.
```

### Mẹo UX cho trường số

`TextInput` của React Native làm việc với chuỗi. Để trải nghiệm tốt hơn:

- Dùng `keyboardType="numeric"`
- Lọc đầu vào khi gõ: `t.replace(/[^0-9]/g, "")`
- Khi lưu mới ép sang số bằng `Number(...)`

### Trường ngày (date)

`type: "date"` bắt buộc định dạng `YYYY-MM-DD` và kiểm tra ngày hợp lệ theo lịch (ví dụ `2025-02-30` là không hợp lệ). Có hỗ trợ `minDate`/`maxDate` nếu cần.

### Khắc phục sự cố

- Bị hiện 2 thông báo lỗi? Hãy để chỉ `validate()` hiển thị Alert, bỏ các Alert chung trong handler lưu/cập nhật.
- `pattern` trong schema nên là `RegExp` (không phải chuỗi).
- Trường không bắt buộc: bỏ `required` hoặc đặt `false`.
