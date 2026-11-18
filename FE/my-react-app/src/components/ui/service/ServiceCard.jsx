import { Building2, Droplets, Edit2, Trash2, Wrench, Zap } from "lucide-react";
import Badge from "../Badge";

const ICON_BY_UNIT = {
  kWh: Zap,
  m3: Droplets,
};

const UNIT_LABEL = {
  kWh: "kWh",
  m3: "m³",
  tháng: "tháng",
  chiếc: "chiếc",
  người: "người",
};

export default function ServiceCard({ service, onEdit, onDelete }) {
  const IconComponent = ICON_BY_UNIT[service.unit] || Wrench;

  return (
    <div className="flex flex-col justify-between rounded-md border border-gray-100 bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900">
      <div>
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <IconComponent
              className="h-6 w-6 shrink-0 text-[#61afef]"
              strokeWidth={1.6}
            />
            <div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                {service.name}
              </h3>
              <span className="text-[11px] text-gray-600 dark:text-gray-400">
                {service.isMetered
                  ? "Chốt chỉ số hàng tháng"
                  : "Thu cố định hàng tháng"}
              </span>
            </div>
          </div>

          <Badge variant={service.isDefault ? "success" : "info"} size="xs">
            {service.isDefault ? "Mặc định" : "Đăng ký"}
          </Badge>
        </div>

        <div className="mb-4 flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-400">
          <Building2 className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            {service.houseName || "Chưa xác định dãy trọ"}
          </span>
        </div>

        <div className="mb-4 flex items-center justify-between rounded-md border border-gray-100 bg-gray-50 p-3 dark:border-neutral-800 dark:bg-neutral-800/60">
          <span className="text-xs text-gray-600 dark:text-gray-400">
            Đơn giá:
          </span>
          <div className="text-right">
            <span className="text-base font-extrabold text-[#61afef]">
              {Number(service.price).toLocaleString("vi-VN")} đ
            </span>
            <span className="ml-1 text-xs text-gray-600 dark:text-gray-400">
              / {UNIT_LABEL[service.unit] || service.unit}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-3 dark:border-neutral-800">
        <button
          type="button"
          onClick={() => onEdit(service)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-200 dark:bg-neutral-800 dark:text-gray-300 dark:hover:bg-neutral-700"
        >
          <Edit2 className="h-3.5 w-3.5" />
          Sửa
        </button>
        <button
          type="button"
          onClick={() => onDelete(service.id, service.name)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#e06c75]/10 px-3 py-1.5 text-xs font-semibold text-[#e06c75] transition hover:bg-[#e06c75]/20"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Xóa
        </button>
      </div>
    </div>
  );
}
