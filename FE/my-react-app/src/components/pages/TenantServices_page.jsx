import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Loader2,
  Plus,
  Receipt,
  Wrench,
  X,
} from "lucide-react";
import api from "../util/api";
import Modal from "../ui/Modal";
import Badge from "../ui/Badge";
import { useUser } from "../../context/UserContext";

const formatMoney = (value) => `${Number(value || 0).toLocaleString("vi-VN")} đ`;

const monthLabel = (value) => {
  const [year, month] = String(value || "").split("-");
  return `Tháng ${Number(month)}/${year}`;
};

const formatDate = (value) => {
  if (!value) return "";
  const [datePart] = String(value).split("T");
  const [year, month, day] = datePart.split("-");
  return `${day}/${month}/${year}`;
};

export default function TenantServicesPage() {
  const { user } = useUser();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);
  const [month, setMonth] = useState("");
  const [contractId, setContractId] = useState("");
  const [selectedService, setSelectedService] = useState(null);
  const [quantity, setQuantity] = useState("1");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const [preview, setPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [previewTick, setPreviewTick] = useState(0);

  const applyOverview = useCallback((result) => {
    setData(result);
    setMonth((prev) => prev || result.currentMonth);
    setContractId((prev) => prev || result.contracts?.[0]?.id || "");
    setError("");
  }, []);

  useEffect(() => {
    let cancelled = false;

    api
      .get("/service-registration/overview")
      .then((result) => {
        if (cancelled) return;
        applyOverview(result);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [applyOverview]);

  useEffect(() => {
    if (!month) return undefined;
    let cancelled = false;

    setPreview(null);
    setPreviewLoading(true);
    setPreviewError("");
    api
      .get(`/invoice/my/preview?billing_month=${month}`)
      .then((result) => {
        if (cancelled) return;
        setPreview(result);
      })
      .catch((err) => {
        if (cancelled) return;
        setPreview(null);
        setPreviewError(err?.message || "Không tải được tạm tính");
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [month, previewTick]);

  const reload = async () => {
    try {
      const result = await api.get("/service-registration/overview");
      applyOverview(result);
    } catch (err) {
      setError(err.message);
    }
  };

  const contract = useMemo(() => {
    const contracts = data?.contracts || [];
    return contracts.find((item) => item.id === contractId) || contracts[0] || null;
  }, [data, contractId]);
  const isLocked = Boolean(contract?.lockedMonths?.includes(month));
  const hasInvoice = Boolean(contract?.invoicedMonths?.includes(month));

  const monthRegistrations = useMemo(() => {
    if (!contract) return [];
    return contract.registrations.filter((item) => item.billingMonth === month);
  }, [contract, month]);

  const registeredServiceIds = useMemo(
    () =>
      new Set(
        monthRegistrations
          .filter((item) => item.status === "ACTIVE")
          .map((item) => item.serviceId),
      ),
    [monthRegistrations],
  );

  const defaultServices = useMemo(
    () => (contract?.services || []).filter((item) => item.isDefault && !item.isMetered),
    [contract],
  );

  const addOnServices = useMemo(
    () => (contract?.services || []).filter((item) => item.isRegisterable),
    [contract],
  );

  const registeredTotal = monthRegistrations
    .filter((item) => item.status === "ACTIVE")
    .reduce((sum, item) => sum + Number(item.estimatedTotal || 0), 0);

  const previewDetails = preview?.details || [];
  const previewPending = preview?.pending || [];
  const previewInvoiceStatus = preview?.invoice?.status || null;
  const previewStatusKey =
    typeof previewInvoiceStatus === "string"
      ? previewInvoiceStatus
      : previewInvoiceStatus?.value || null;

  const openModal = (service) => {
    setSelectedService(service);
    setQuantity("1");
  };

  const closeModal = () => {
    if (submitting) return;
    setSelectedService(null);
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    if (!contract || !selectedService) return;
    const parsedQuantity = Number(quantity);
    if (!parsedQuantity || parsedQuantity <= 0) {
      setError("Số lượng phải lớn hơn 0");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      await api.post("/service-registration", {
        contractId: contract.id,
        serviceId: selectedService.id,
        billingMonth: month,
        quantity: parsedQuantity,
      });
      setSelectedService(null);
      setNotice(`Đã gửi đăng ký ${selectedService.name} cho ${monthLabel(month)}`);
      await reload();
      setPreviewTick((tick) => tick + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (registration) => {
    setError("");
    try {
      await api.delete(`/service-registration/${registration.id}`);
      setNotice(`Đã huỷ đăng ký ${registration.serviceName} của ${monthLabel(registration.billingMonth)}`);
      await reload();
      setPreviewTick((tick) => tick + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto flex w-full max-w-5xl items-center gap-2 px-4 py-16 text-sm text-neutral-600 sm:px-6 lg:px-8 dark:text-neutral-400">
        <Loader2 className="h-4 w-4 animate-spin" />
        Đang tải thông tin dịch vụ...
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/report"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 transition hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Quản lý và hỗ trợ
      </Link>

      <header className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-600 dark:text-neutral-500">
            Đăng ký dịch vụ
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl dark:text-white">
            Dịch vụ thêm theo tháng
          </h1>
          <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
            Điện, nước, rác và dịch vụ mặc định đã được tính tự động. Bạn chỉ
            đăng ký những dịch vụ dùng riêng trong từng tháng.
          </p>
        </div>
        {contract && (
          <div className="rounded-md border border-neutral-200 bg-white px-4 py-3 text-right dark:border-neutral-800 dark:bg-neutral-900">
            <p className="text-sm font-semibold text-neutral-950 dark:text-white">
              Phòng {contract.roomName}
            </p>
            <p className="text-[11px] text-neutral-600 dark:text-neutral-400">
              {contract.houseName}
            </p>
          </div>
        )}
      </header>

      {error && (
        <div className="mt-5 flex items-start gap-2 rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 p-3 text-xs text-[#e06c75]">
          <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="ml-auto shrink-0 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {notice && (
        <div className="mt-5 flex items-start gap-2 rounded-md border border-[#98c379]/30 bg-[#98c379]/10 p-3 text-xs text-[#98c379]">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="ml-auto shrink-0 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {!contract ? (
        <div className="mt-8 rounded-md border border-dashed border-neutral-200 p-8 text-center dark:border-neutral-800">
          <p className="text-sm font-semibold text-neutral-950 dark:text-white">
            Bạn chưa có hợp đồng đang hiệu lực
          </p>
          <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
            Cần có hợp đồng thuê phòng trước khi đăng ký dịch vụ.
          </p>
        </div>
      ) : (
        <>
          {(data?.contracts || []).length > 1 && (
            <section className="mt-6 rounded-md border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
              <p className="text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                Chọn hợp đồng
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {data.contracts.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setContractId(item.id)}
                    className={`rounded-md border px-3 py-2 text-left text-xs transition cursor-pointer ${
                      contract?.id === item.id
                        ? "border-neutral-900 bg-neutral-50 dark:border-neutral-100 dark:bg-neutral-800"
                        : "border-neutral-200 hover:border-neutral-300 dark:border-neutral-700"
                    }`}
                  >
                    <span className="block font-semibold text-neutral-900 dark:text-neutral-100">
                      Phòng {item.roomName}
                    </span>
                    <span className="block text-[11px] text-neutral-600 dark:text-neutral-400">
                      {item.houseName}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className="mt-6 flex flex-col gap-3 rounded-md border border-neutral-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
              <CalendarDays className="h-4 w-4" />
              Kỳ đăng ký
            </div>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
              <input
                type="month"
                min={data?.months?.[0]}
                max={data?.months?.[data.months.length - 1]}
                value={month}
                onChange={(event) => {
                  if (event.target.value) setMonth(event.target.value);
                }}
                className="rounded-md border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-800 outline-none transition focus:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:focus:border-neutral-500"
              />
              <button
                type="button"
                onClick={() => setMonth(data?.months?.[0] || month)}
                className="rounded-md border border-neutral-200 px-3 py-2 text-[11px] font-semibold text-neutral-600 transition hover:border-neutral-300 dark:border-neutral-700 dark:text-neutral-300 cursor-pointer"
              >
                Tháng này
              </button>
              <button
                type="button"
                onClick={() => setMonth(data?.months?.[1] || month)}
                className="rounded-md border border-neutral-200 px-3 py-2 text-[11px] font-semibold text-neutral-600 transition hover:border-neutral-300 dark:border-neutral-700 dark:text-neutral-300 cursor-pointer"
              >
                Tháng sau
              </button>
            </div>
          </section>

          {isLocked && (
            <div className="mt-4 flex items-start gap-2 rounded-md border border-[#e5c07b]/30 bg-[#e5c07b]/10 p-3 text-xs text-[#e5c07b]">
              <Receipt className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Hóa đơn {monthLabel(month)} đã được thanh toán nên không thể thay
              đổi đăng ký dịch vụ của tháng này.
            </div>
          )}

          {!isLocked && hasInvoice && (
            <div className="mt-4 flex items-start gap-2 rounded-md border border-[#61afef]/30 bg-[#61afef]/10 p-3 text-xs text-[#61afef]">
              <Receipt className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Hóa đơn {monthLabel(month)} đã được lập nhưng khách chưa thanh
              toán — thay đổi dịch vụ sẽ tự cập nhật vào hóa đơn.
            </div>
          )}

          <section className="mt-6 overflow-hidden rounded-md border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex flex-col gap-2 border-b border-neutral-100 p-4 sm:flex-row sm:items-start sm:justify-between dark:border-neutral-800">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-semibold text-neutral-950 dark:text-white">
                  <Receipt className="h-4 w-4 text-[#61afef]" />
                  Tạm tính hóa đơn {monthLabel(month)}
                </h2>
                <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-400">
                  Cập nhật ngay khi bạn đăng ký/hủy dịch vụ. Điện, nước lấy theo
                  chỉ số tháng {monthLabel(preview?.readingMonth)}.
                </p>
                {previewStatusKey && (
                  <div className="mt-1.5">
                    {previewStatusKey === "PAID" ? (
                      <Badge variant="success" size="xs">
                        Hóa đơn đã thanh toán
                      </Badge>
                    ) : (
                      <Badge variant="danger" size="xs">
                        Hóa đơn đã xuất · chưa thanh toán
                      </Badge>
                    )}
                  </div>
                )}
              </div>
              <div className="text-left sm:text-right">
                <span className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
                  Tổng dự kiến
                </span>
                {previewLoading ? (
                  <Loader2 className="mt-1 h-4 w-4 animate-spin text-[#61afef]" />
                ) : (
                  <b className="text-lg font-bold text-[#61afef]">
                    {formatMoney(preview?.totalAmount)}
                  </b>
                )}
              </div>
            </div>

            {previewError ? (
              <p className="p-4 text-xs text-neutral-600 dark:text-neutral-400">
                Không tải được tạm tính: {previewError}
              </p>
            ) : !preview && previewLoading ? (
              <p className="flex items-center gap-2 p-4 text-xs text-neutral-600 dark:text-neutral-400">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Đang tính tạm tính...
              </p>
            ) : preview ? (
              <div className="space-y-3 p-4">
                {previewPending.length > 0 && (
                  <div className="flex items-start gap-2 rounded-md border border-[#e5c07b]/30 bg-[#e5c07b]/10 p-3 text-xs text-[#e5c07b]">
                    <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <div className="space-y-0.5">
                      {previewPending.map((item) => (
                        <p key={item.serviceId}>{item.message}</p>
                      ))}
                      <p className="text-[11px] leading-relaxed opacity-90">
                        Khoản này chưa được cộng vào tạm tính; hệ thống tự cộng
                        khi chủ trọ ghi chỉ số.
                      </p>
                    </div>
                  </div>
                )}

                <div className="divide-y divide-neutral-100 overflow-hidden rounded-md border border-neutral-200 text-xs dark:divide-neutral-800 dark:border-neutral-800">
                  {previewDetails.map((detail, idx) => {
                    const isRoom = detail.type === "RENT";
                    const isMeter =
                      detail.type === "ELECTRICITY" || detail.type === "WATER";
                    const unit =
                      detail.type === "ELECTRICITY"
                        ? "kWh"
                        : detail.type === "WATER"
                          ? "m³"
                          : "";
                    return (
                      <div
                        key={`${detail.name}-${idx}`}
                        className={`flex items-center justify-between p-2.5 ${
                          isRoom
                            ? ""
                            : "bg-neutral-50/60 dark:bg-neutral-800/30"
                        }`}
                      >
                        <div>
                          <span className="block font-medium text-neutral-800 dark:text-neutral-200">
                            {isRoom ? "Tiền phòng" : detail.name}
                          </span>
                          {!isRoom && (
                            <span className="text-[10px] text-neutral-600 dark:text-neutral-400">
                              {Number(detail.quantity).toLocaleString("vi-VN")}
                              {isMeter ? ` ${unit}` : ""} ×{" "}
                              {Number(detail.unitPrice).toLocaleString("vi-VN")} đ
                            </span>
                          )}
                        </div>
                        <b className="text-neutral-900 dark:text-white">
                          {formatMoney(detail.total)}
                        </b>
                      </div>
                    );
                  })}
                </div>

                <p className="text-[11px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {previewStatusKey === "PAID"
                    ? "Hóa đơn tháng này đã chốt và thanh toán nên các khoản sẽ không thay đổi nữa."
                    : previewStatusKey === "UNPAID"
                      ? "Hóa đơn tháng này đã xuất nhưng chưa thanh toán — mọi thay đổi dịch vụ hoặc chỉ số sẽ tự cập nhật vào hóa đơn."
                      : "Hóa đơn chưa được xuất — đây là tạm tính theo dữ liệu hiện tại."}
                </p>
              </div>
            ) : null}
          </section>

          <section className="mt-6">
            <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
              Dịch vụ mặc định
            </h2>
            <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-400">
              Tự động cộng vào hoá đơn hàng tháng, không cần đăng ký.
            </p>

            {defaultServices.length === 0 ? (
              <p className="mt-3 rounded-md border border-dashed border-neutral-200 p-4 text-xs text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
                Nhà trọ chưa cấu hình dịch vụ mặc định.
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {defaultServices.map((service) => (
                  <div
                    key={service.id}
                    className="flex items-center justify-between gap-3 rounded-md border border-neutral-200 bg-neutral-50/60 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-800/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                        {service.name}
                      </p>
                      <p className="text-[11px] text-neutral-600 dark:text-neutral-400">
                        {formatMoney(service.price)} / {service.unit}
                      </p>
                    </div>
                    <Badge variant="success" size="xs">
                      Mặc định
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="mt-8">
            <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
              Dịch vụ đăng ký thêm
            </h2>
            <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-400">
              Chỉ tính cho đúng tháng bạn đăng ký.
            </p>

            {addOnServices.length === 0 ? (
              <p className="mt-3 rounded-md border border-dashed border-neutral-200 p-4 text-xs text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
                Nhà trọ chưa có dịch vụ đăng ký thêm.
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {addOnServices.map((service) => {
                  const registered = registeredServiceIds.has(service.id);
                  return (
                    <div
                      key={service.id}
                      className="flex items-start justify-between gap-3 rounded-md border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Wrench className="h-3.5 w-3.5 shrink-0 text-neutral-600 dark:text-neutral-400" />
                          <p className="truncate text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                            {service.name}
                          </p>
                        </div>
                        <p className="mt-1 text-[11px] text-neutral-600 dark:text-neutral-400">
                          {formatMoney(service.price)} / {service.unit}
                        </p>
                      </div>

                      {registered ? (
                        <Badge variant="info" size="xs">
                          Đã đăng ký
                        </Badge>
                      ) : (
                        <button
                          type="button"
                          disabled={isLocked}
                          onClick={() => openModal(service)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-md bg-neutral-900 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                          Đăng ký
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <section className="mt-8">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
                Đã đăng ký trong {monthLabel(month)}
              </h2>
              <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                {formatMoney(registeredTotal)}
              </span>
            </div>

            {monthRegistrations.length === 0 ? (
              <p className="mt-3 rounded-md border border-dashed border-neutral-200 p-4 text-xs text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
                Chưa có dịch vụ nào được đăng ký trong tháng này.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-neutral-100 overflow-hidden rounded-md border border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
                {monthRegistrations.map((registration) => (
                  <div
                    key={registration.id}
                    className="flex flex-col gap-2 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:bg-neutral-900"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                          {registration.serviceName}
                        </p>
                        <Badge
                          variant={registration.status === "ACTIVE" ? "success" : "neutral"}
                          size="xs"
                        >
                          {registration.status === "ACTIVE" ? "Đang áp dụng" : "Đã huỷ"}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-[11px] text-neutral-600 dark:text-neutral-400">
                        {registration.quantity} × {formatMoney(registration.servicePrice)} ={" "}
                        {formatMoney(registration.estimatedTotal)}
                        {registration.createdAt
                          ? ` · Đăng ký ${formatDate(registration.createdAt)}`
                          : ""}
                      </p>
                    </div>

                    {registration.status === "ACTIVE" &&
                      !isLocked &&
                      (selectedContract?.isMainTenant ||
                        (user?.id && registration.requestedBy === String(user.id))) && (
                      <button
                        type="button"
                        onClick={() => handleCancel(registration)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-neutral-200 px-3 py-1.5 text-[11px] font-semibold text-neutral-600 transition hover:border-[#e06c75]/40 hover:text-[#e06c75] dark:border-neutral-700 dark:text-neutral-300 cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                        Huỷ
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <Modal
        isOpen={Boolean(selectedService)}
        onClose={closeModal}
        title={selectedService ? `Đăng ký ${selectedService.name}` : "Đăng ký dịch vụ"}
        description={
          selectedService
            ? `${monthLabel(month)} · ${formatMoney(selectedService.price)} / ${selectedService.unit}`
            : ""
        }
        maxWidth="max-w-md"
        bodyClassName="space-y-4 text-sm"
        footer={
          <div className="flex w-full items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={closeModal}
              disabled={submitting}
              className="rounded-md border border-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-50 disabled:opacity-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="service-registration-form"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Đang gửi
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Gửi đăng ký
                </>
              )}
            </button>
          </div>
        }
      >
        <form id="service-registration-form" onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Số lượng
            </label>
            <input
              type="number"
              min="1"
              step="1"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              className="w-full rounded-md border border-neutral-200 bg-white px-3 py-2.5 text-sm text-neutral-900 outline-none transition focus:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:focus:border-neutral-500"
            />
            <p className="mt-1.5 text-[11px] text-neutral-600 dark:text-neutral-400">
              Ví dụ: gửi 2 xe thì nhập 2.
            </p>
          </div>

          <div className="flex items-center justify-between rounded-md bg-neutral-50 px-3 py-2.5 text-xs dark:bg-neutral-800/60">
            <span className="text-neutral-600 dark:text-neutral-400">Tạm tính</span>
            <span className="font-semibold text-neutral-900 dark:text-neutral-100">
              {selectedService
                ? formatMoney(Number(quantity || 0) * selectedService.price)
                : formatMoney(0)}
            </span>
          </div>

          <p className="text-[11px] leading-relaxed text-neutral-600 dark:text-neutral-400">
            Chủ trọ sẽ nhận được thông báo. Dịch vụ được cộng vào hoá đơn đúng
            tháng đã đăng ký.
          </p>
        </form>
      </Modal>
    </div>
  );
}
