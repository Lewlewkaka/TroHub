import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BellOff,
  Building2,
  CalendarDays,
  DoorClosed,
  Loader2,
  RefreshCcw,
} from "lucide-react";
import Badge from "../ui/Badge";
import Modal from "../ui/Modal";
import api from "../util/api";

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "—";

export default function ProfileSubscriptionTab() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState("");
  const [renewing, setRenewing] = useState(false);
  const [renewError, setRenewError] = useState("");

  useEffect(() => {
    api
      .get("/subscription/my")
      .then((res) => setData(res))
      .catch((err) =>
        setError(err.message || "Lỗi tải gói dịch vụ"),
      )
      .finally(() => setLoading(false));
  }, []);

  const toggleAutoRenew = async (enabled) => {
    setActionError("");
    setSubmitting(true);
    try {
      const res = await api.patch("/subscription/auto-renew", { enabled });
      setData(res);
      setConfirmOpen(false);
    } catch (err) {
      setActionError(err.message || "Không cập nhật được gia hạn");
    } finally {
      setSubmitting(false);
    }
  };

  const renewPackage = async () => {
    if (!data?.packageId) return;
    setRenewError("");
    setRenewing(true);
    try {
      const res = await api.post("/subscription/renew", {
        packageId: data.packageId,
        paymentMethod: "Chuyển khoản",
      });
      setData(res);
    } catch (err) {
      setRenewError(err.message || "Không gia hạn được gói dịch vụ");
    } finally {
      setRenewing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-md border border-neutral-200 bg-white p-6 text-sm text-neutral-600 dark:text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Đang tải gói dịch vụ...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 p-6 text-sm text-[#e06c75]">
        {error}
      </div>
    );
  }

  if (!data?.hasSubscription) {
    return (
      <div className="rounded-md border border-neutral-200 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
        <h3 className="text-lg font-bold text-neutral-950 dark:text-white">
          Chưa có gói dịch vụ
        </h3>
        <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-500">
          Bạn cần đăng ký gói dịch vụ để thêm phòng và sử dụng đầy đủ tính năng.
        </p>
        <Link
          to="/pricing"
          className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
        >
          Xem gói dịch vụ
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  const expired = data.status !== "ACTIVE" || data.daysLeft < 0;
  const warning = !expired && data.daysLeft <= 7;
  const badgeVariant = expired ? "danger" : warning ? "warning" : "success";
  const badgeLabel = expired
    ? "Đã hết hạn"
    : warning
      ? `Còn ${data.daysLeft} ngày`
      : "Đang hoạt động";
  const roomPercent = data.maxRooms
    ? Math.min(100, Math.round((data.usedRooms / data.maxRooms) * 100))
    : 0;
  const autoRenew = data.autoRenew !== false;

  return (
    <div className="space-y-4">
      <div className="rounded-md border border-neutral-200 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-neutral-950 dark:text-white">
              {data.packageName}
            </h3>
            <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-500">
              {expired
                ? "Gói dịch vụ đã hết hạn. Gia hạn để tiếp tục sử dụng."
                : "Gói cước đang hoạt động trên hệ thống TrọHub."}
            </p>
          </div>
          <Badge variant={badgeVariant} dot>
            {badgeLabel}
          </Badge>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-md border border-neutral-100 bg-neutral-50 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-800/50">
            <CalendarDays className="h-4 w-4 text-neutral-600 dark:text-neutral-400" />
            <div>
              <p className="text-[11px] font-medium text-neutral-600 dark:text-neutral-500">
                Bắt đầu
              </p>
              <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                {formatDate(data.startDate)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-md border border-neutral-100 bg-neutral-50 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-800/50">
            <CalendarDays className="h-4 w-4 text-neutral-600 dark:text-neutral-400" />
            <div>
              <p className="text-[11px] font-medium text-neutral-600 dark:text-neutral-500">
                Hết hạn
              </p>
              <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                {formatDate(data.endDate)}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-neutral-100 bg-neutral-50 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-800/50">
          <div className="flex items-center gap-2 text-xs">
            <RefreshCcw className="h-3.5 w-3.5 text-neutral-600 dark:text-neutral-400" />
            <span className="font-medium text-neutral-700 dark:text-neutral-300">
              Tự động gia hạn
            </span>
            <span
              className={`font-semibold ${
                autoRenew
                  ? "text-[#98c379]"
                  : "text-neutral-600 dark:text-neutral-400"
              }`}
            >
              {autoRenew ? "Đang bật" : "Đã tắt"}
            </span>
          </div>
          {!expired &&
            (autoRenew ? (
              <button
                type="button"
                onClick={() => {
                  setActionError("");
                  setConfirmOpen(true);
                }}
                className="cursor-pointer rounded-md border border-[#e06c75]/40 bg-[#e06c75]/10 px-3 py-1.5 text-xs font-semibold text-[#e06c75] transition hover:bg-[#e06c75]/20"
              >
                Bỏ gia hạn
              </button>
            ) : (
              <button
                type="button"
                onClick={() => toggleAutoRenew(true)}
                disabled={submitting}
                className="cursor-pointer rounded-md bg-neutral-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
              >
                {submitting ? "Đang xử lý..." : "Bật gia hạn"}
              </button>
            ))}
        </div>

        <p className="mt-2 text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-500">
          {autoRenew
            ? "Gói sẽ được gia hạn tự động khi hết hạn."
            : "Gói vẫn dùng được đến hết hạn, sau đó sẽ không gia hạn tự động."}
        </p>

        {actionError && !confirmOpen && (
          <p className="mt-2 text-[11px] text-[#e06c75]">{actionError}</p>
        )}

        <div className="mt-5 space-y-3">
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-neutral-600 dark:text-neutral-300">
                <DoorClosed className="h-3.5 w-3.5 text-neutral-600 dark:text-neutral-400" />
                Phòng đã dùng
              </span>
              <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                {data.usedRooms}/{data.maxRooms}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
              <div
                className={`h-full rounded-full ${roomPercent >= 100 ? "bg-[#e06c75]" : "bg-[#61afef]"}`}
                style={{ width: `${roomPercent}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-500">
            <Building2 className="h-3.5 w-3.5 text-neutral-600 dark:text-neutral-400" />
            Tối đa {data.maxHouses} dãy trọ
          </div>
        </div>

        {expired && data.packageId ? (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={renewPackage}
              disabled={renewing}
              className="inline-flex items-center gap-1.5 rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
            >
              {renewing ? "Đang gia hạn..." : "Gia hạn gói hiện tại"}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
            <Link
              to="/pricing"
              className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 px-4 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              Xem gói khác
            </Link>
          </div>
        ) : (
          <Link
            to="/pricing"
            className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
          >
            Nâng cấp gói
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        )}

        {renewError && (
          <p className="mt-2 text-[11px] text-[#e06c75]">{renewError}</p>
        )}
      </div>

      <Modal
        isOpen={confirmOpen}
        onClose={() => {
          if (!submitting) {
            setConfirmOpen(false);
            setActionError("");
          }
        }}
        title="Bỏ gia hạn gói dịch vụ"
        description={`${data.packageName} · hết hạn ${formatDate(data.endDate)}`}
        maxWidth="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setConfirmOpen(false);
                setActionError("");
              }}
              disabled={submitting}
              className="cursor-pointer rounded-md px-4 py-2 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-100 disabled:opacity-50 dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              Giữ gia hạn
            </button>
            <button
              type="button"
              onClick={() => toggleAutoRenew(false)}
              disabled={submitting}
              className="cursor-pointer rounded-md bg-[#e06c75] px-5 py-2 text-xs font-semibold text-neutral-950 shadow-md transition hover:bg-[#e06c75]/85 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Đang xử lý..." : "Xác nhận bỏ gia hạn"}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          {actionError && (
            <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 p-3 text-xs text-[#e06c75]">
              {actionError}
            </div>
          )}

          <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
            Gói vẫn hoạt động bình thường đến hết{" "}
            <b className="text-neutral-900 dark:text-white">
              {formatDate(data.endDate)}
            </b>
            . Sau ngày này gói sẽ không được gia hạn tự động.
          </p>

          <div className="flex items-start gap-2 rounded-md border border-[#e5c07b]/30 bg-[#e5c07b]/10 p-3 text-xs text-[#b8860b] dark:text-[#e5c07b]">
            <BellOff className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              Bạn có thể bật gia hạn lại bất cứ lúc nào trước ngày hết hạn. Phòng
              và dữ liệu hiện tại không bị ảnh hưởng.
            </span>
          </div>
        </div>
      </Modal>
    </div>
  );
}
