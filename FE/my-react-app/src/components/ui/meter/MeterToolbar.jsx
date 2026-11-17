import { PlugZap, Waves, Calendar } from "lucide-react";
import Tabs from "../Tabs";

const METER_TABS = [
  { id: "electricity", label: "Chỉ số Điện", icon: PlugZap },
  { id: "water", label: "Chỉ số Nước", icon: Waves },
];

export default function MeterToolbar({
  meterType,
  onChangeMeterType,
  billingMonth,
  onChangeBillingMonth,
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <Tabs
        tabs={METER_TABS}
        activeTab={meterType}
        onChange={onChangeMeterType}
      />

      <div className="flex items-center gap-2 bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 p-2 rounded-md shadow-sm self-start sm:self-auto">
        <Calendar className="w-4 h-4 text-gray-600 dark:text-gray-400 ml-2" />
        <span className="text-xs font-semibold text-gray-600 dark:text-gray-500">Kỳ thu:</span>
        <input
          type="month"
          value={billingMonth}
          onChange={(e) => onChangeBillingMonth(e.target.value)}
          className="rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-2.5 py-1 text-xs text-gray-700 dark:text-gray-200 font-semibold outline-none focus:border-[#61afef]"
        />
      </div>
    </div>
  );
}
