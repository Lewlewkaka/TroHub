import { CheckCircle2, CircleAlert } from "lucide-react";

const STYLES = {
  error: {
    icon: CircleAlert,
    className:
      "border-[#e06c75]/30 bg-[#e06c75]/10 text-[#e06c75]",
  },
  success: {
    icon: CheckCircle2,
    className:
      "border-[#98c379]/30 bg-[#98c379]/10 text-[#98c379]",
  },
};

export default function MeterStatusBanner({ variant = "error", children }) {
  const style = STYLES[variant] || STYLES.error;
  const Icon = style.icon;

  return (
    <div
      className={`flex items-start gap-2 rounded-md border p-3 text-xs ${style.className}`}
    >
      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
      <span>{children}</span>
    </div>
  );
}
