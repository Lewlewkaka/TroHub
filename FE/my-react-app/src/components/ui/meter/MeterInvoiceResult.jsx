import { CheckCircle2 } from "lucide-react";

export default function MeterInvoiceResult({ result }) {
  if (!result) return null;

  return (
    <div className="space-y-1.5 rounded-md border border-[#98c379]/30 bg-[#98c379]/10 p-3 text-xs text-[#98c379]">
      <p className="flex items-start gap-2">
        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          Đã lập {result.createdCount} hoá đơn, bỏ qua {result.skippedCount} phòng
          đã có và gửi {result.notifiedCount} thông báo tới khách thuê.
        </span>
      </p>

      {result.failed?.length > 0 && (
        <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 p-2 text-[#e06c75]">
          {result.failed.map((item) => (
            <p key={item.roomName}>
              {item.roomName}: {item.error}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
