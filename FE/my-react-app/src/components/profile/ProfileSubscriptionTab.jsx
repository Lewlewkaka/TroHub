import React from "react";

/**
 * Tab "Gói cước SaaS" dành cho Landlord.
 */
export default function ProfileSubscriptionTab() {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
      <h3 className="text-lg font-bold text-neutral-950 dark:text-white">
        Gói TrọHub Pro Doanh Nghiệp
      </h3>
      <p className="mt-1 text-xs text-neutral-500">
        Gói cước đang hoạt động bình thường trên hệ thống vận hành Trọ Hub.
      </p>
    </div>
  );
}
