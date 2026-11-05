export const fmtMoney = (val) =>
  typeof val === "number"
    ? val.toLocaleString("vi-VN", { style: "currency", currency: "VND" })
    : val || "—";

export const fmtDate = (iso) => {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return isNaN(d.getTime()) ? iso : d.toLocaleDateString("vi-VN");
  } catch {
    return iso;
  }
};
