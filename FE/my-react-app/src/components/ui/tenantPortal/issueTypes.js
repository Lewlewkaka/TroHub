export const ISSUE_TYPES = [
  { value: "dien", label: "Hỏng điện / Đèn / Ổ cắm" },
  { value: "nuoc", label: "Hỏng nước / Rò rỉ / Ống nước" },
  { value: "thiet_bi", label: "Hỏng điều hòa / Nóng lạnh / Máy giặt" },
  { value: "an_ninh", label: "An ninh / Khóa cửa / Thẻ từ" },
  { value: "khac", label: "Ý kiến đóng góp khác" },
];

export const ISSUE_TYPE_LABELS = Object.fromEntries(
  ISSUE_TYPES.map((type) => [type.value, type.label]),
);
