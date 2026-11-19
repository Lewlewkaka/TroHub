import { Loader2 } from "lucide-react";

export default function MeterPlaceholder({ loading, children }) {
  return (
    <div className="flex items-center justify-center gap-2 rounded-md border border-dashed border-neutral-200 p-6 text-xs text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      <span>{children}</span>
    </div>
  );
}
