import React from "react";

export default function IdentityFieldLabel({ children, required = false }) {
  return (
    <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
      {children} {required && <span className="text-red-500 dark:text-[#e06c75]">*</span>}
    </label>
  );
}
