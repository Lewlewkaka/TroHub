// Cấu hình các bộ lọc phòng trọ dùng chung cho RoomFilterBar và trang tìm phòng.
// Mỗi option có hàm `test(value)` để trang cha dùng lại khi filter dữ liệu.

export const PRICE_OPTIONS = [
  { value: "all", label: "Tất cả mức giá", test: () => true },
  { value: "under2", label: "Dưới 2 triệu", test: (p) => p < 2_000_000 },
  {
    value: "2to35",
    label: "2 – 3.5 triệu",
    test: (p) => p >= 2_000_000 && p < 3_500_000,
  },
  {
    value: "35to5",
    label: "3.5 – 5 triệu",
    test: (p) => p >= 3_500_000 && p < 5_000_000,
  },
  { value: "over5", label: "Trên 5 triệu", test: (p) => p >= 5_000_000 },
];

export const AREA_OPTIONS = [
  { value: "all", label: "Tất cả diện tích", test: () => true },
  { value: "under20", label: "Dưới 20 m²", test: (a) => a < 20 },
  { value: "20to30", label: "20 – 30 m²", test: (a) => a >= 20 && a <= 30 },
  { value: "over30", label: "Trên 30 m²", test: (a) => a > 30 },
];

export const CAPACITY_OPTIONS = [
  { value: "all", label: "Tất cả sức chứa", test: () => true },
  { value: "1", label: "1 người", test: (c) => c === 1 },
  { value: "2", label: "2 người", test: (c) => c === 2 },
  { value: "3to4", label: "3 – 4 người", test: (c) => c >= 3 && c <= 4 },
];

export const SORT_OPTIONS = [
  { value: "newest", label: "Mới đăng nhất" },
  { value: "priceAsc", label: "Giá: Thấp đến cao" },
  { value: "priceDesc", label: "Giá: Cao đến thấp" },
  { value: "areaDesc", label: "Diện tích: Lớn đến bé" },
];

export const DEFAULT_FILTERS = {
  searchTerm: "",
  priceRange: "all",
  district: "all",
  capacity: "all",
  areaRange: "all",
  sortBy: "newest",
};
