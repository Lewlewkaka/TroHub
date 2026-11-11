import React from "react";
import IdentityReadOnlyView from "./identity/IdentityReadOnlyView";
import IdentityEditForm from "./identity/IdentityEditForm";

export default function IdentityInfoCard({
  data = {},
  readOnly = false,
  onChange = null,
  onSubmit = null,
  isSaving = false,
  title = "Thông tin định danh pháp lý",
  subtitle = "Dữ liệu pháp lý dùng cho việc ký kết hợp đồng điện tử và khai báo tạm trú",
  badgeText = "Định danh cấp 2",
}) {
  if (readOnly) {
    return (
      <IdentityReadOnlyView
        data={data}
        title={title}
        subtitle={subtitle}
        badgeText={badgeText}
      />
    );
  }

  return (
    <IdentityEditForm
      data={data}
      onChange={onChange}
      onSubmit={onSubmit}
      isSaving={isSaving}
      title={title}
      subtitle={subtitle}
      badgeText={badgeText}
    />
  );
}
