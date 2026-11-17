import React from "react";
import {
  Filter,
  Banknote,
  MapPin,
  ArrowUpDown,
  Users,
  Maximize2,
  Tag,
  RotateCcw,
} from "lucide-react";
import SearchBar from "./SearchBar";
import {
  PRICE_OPTIONS,
  AREA_OPTIONS,
  CAPACITY_OPTIONS,
  SORT_OPTIONS,
} from "../util/roomFilters";

function FilterSelect({ icon: Icon, value, onChange, label, children }) {
  return (
    <div className="relative min-w-[150px] flex-1">
      {Icon && (
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-600 dark:text-neutral-500" />
      )}
      <select
        aria-label={label}
        value={value}
        onChange={onChange}
        className={`w-full cursor-pointer appearance-none rounded-md border border-neutral-200 bg-neutral-50/50 py-2 pr-8 text-sm text-neutral-700 outline-none transition focus:border-[#61afef] focus:bg-white dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:focus:bg-neutral-900 ${
          Icon ? "pl-9" : "pl-3"
        }`}
      >
        {children}
      </select>
      <svg
        className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-neutral-600 dark:text-neutral-400"
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
          clipRule="evenodd"
        />
      </svg>
    </div>
  );
}

export default function RoomFilterBar({
  filters,
  onChange,
  onReset,
  districtOptions = [],
  categoryOptions = [],
  resultCount = 0,
  loading = false,
  hasActiveFilters = false,
}) {
  return (
    <div className="rounded-md border border-neutral-100 bg-white p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        
        <SearchBar
          placeholder="Tìm theo số phòng, tiêu đề hoặc địa chỉ..."
          value={filters.searchTerm}
          onChange={(e) => onChange("searchTerm", e.target.value)}
          className="relative w-full lg:w-[40%] lg:shrink-0"
        />

        
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <FilterSelect
            icon={Banknote}
            label="Khoảng giá"
            value={filters.priceRange}
            onChange={(e) => onChange("priceRange", e.target.value)}
          >
            {PRICE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            icon={MapPin}
            label="Khu vực"
            value={filters.district}
            onChange={(e) => onChange("district", e.target.value)}
          >
            <option value="all">Tất cả khu vực</option>
            {districtOptions.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            icon={Tag}
            label="Loại phòng"
            value={filters.category}
            onChange={(e) => onChange("category", e.target.value)}
          >
            <option value="all">Tất cả loại phòng</option>
            {categoryOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            icon={Maximize2}
            label="Diện tích"            value={filters.areaRange}
            onChange={(e) => onChange("areaRange", e.target.value)}
          >
            {AREA_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            icon={Users}
            label="Sức chứa"
            value={filters.capacity}
            onChange={(e) => onChange("capacity", e.target.value)}
          >
            {CAPACITY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            icon={ArrowUpDown}
            label="Sắp xếp"
            value={filters.sortBy}
            onChange={(e) => onChange("sortBy", e.target.value)}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </FilterSelect>
        </div>
      </div>

      
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-3 dark:border-neutral-800">
        <p className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
          <Filter className="h-4 w-4 text-neutral-600 dark:text-neutral-400" />
          {loading ? (
            "Đang tìm phòng..."
          ) : (
            <>
              Tìm thấy{" "}
              <span className="font-semibold text-neutral-800 dark:text-neutral-100">
                {resultCount}
              </span>{" "}
              phòng phù hợp
            </>
          )}
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-semibold text-[#61afef] transition hover:bg-[#61afef]/20 dark:hover:bg-[#61afef]/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Đặt lại
          </button>
        )}
      </div>
    </div>
  );
}
