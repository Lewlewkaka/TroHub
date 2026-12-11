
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
  areaRange: "all",
  category: "all",
  sortBy: "newest",
};
