import { Building2, Filter } from "lucide-react";
import SearchBar from "../SearchBar";

export default function MeterFilterBar({
  searchTerm,
  onSearchChange,
  selectedHouse,
  onHouseChange,
  statusFilter,
  onStatusChange,
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between rounded-md bg-white dark:bg-neutral-900 p-4 border border-gray-100 dark:border-neutral-800 shadow-sm">
      <SearchBar
        placeholder="Tìm theo số phòng hoặc tên khách thuê..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
      />

      <div className="flex items-center gap-2">
        <Building2 className="w-4 h-4 text-gray-600 dark:text-gray-400" />
        <select
          value={selectedHouse}
          onChange={(e) => onHouseChange(e.target.value)}
          className="rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50/50 dark:bg-neutral-800 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 outline-none focus:border-[#61afef] focus:bg-white dark:focus:bg-neutral-900 transition cursor-pointer"
        >
          <option value="all">Tất cả nhà trọ</option>
          <option value="Ninh Kiều 1">Ninh Kiều 1</option>
          <option value="Ninh Kiều 2">Ninh Kiều 2</option>
          <option value="Nam Long">Nam Long</option>
        </select>

        <Filter className="w-4 h-4 text-gray-600 dark:text-gray-400 ml-2" />
        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          className="rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50/50 dark:bg-neutral-800 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 outline-none focus:border-[#61afef] focus:bg-white dark:focus:bg-neutral-900 transition cursor-pointer"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="recorded">Đã ghi</option>
          <option value="unrecorded">Chưa ghi</option>
        </select>
      </div>
    </div>
  );
}
