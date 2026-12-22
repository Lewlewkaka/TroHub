import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  DoorClosed,
  Loader2,
} from "lucide-react";
import Badge from "../ui/Badge";
import api from "../util/api";

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "—";

export default function ProfileSubscriptionTab() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [renewing, setRenewing] = useState(false);
  const [renewError, setRenewError] = useState("");
  const [renewNotice, setRenewNotice] = useState("");

  useEffect(() => {
    api
      .get("/subscription/my")
      .then((res) => setData(res))
      .catch((err) =>
        setError(err.message || "Lỗi tải gói dịch vụ"),
      )
      .finally(() => setLoading(false));
  }, []);

  const renewPackage = async () => {
    if (!data?.packageId) return;
    setRenewError("");
    setRenewNotice("");
    setRenewing(true);
    try {
      const res = await api.post("/subscription/renew", {
        packageId: data.packageId,
        paymentMethod: "Chuyển khoản",
      });
      setData(res);
      setRenewNotice(
        `Đã gia hạn gói: hiệu lực đến ${formatDate(res.endDate)}.`,
      );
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

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={renewPackage}
            disabled={renewing || !data.packageId}
            className="inline-flex items-center gap-1.5 rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
          >
            {renewing ? "Đang gia hạn..." : "Gia hạn gói hiện tại"}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
          <Link
            to="/pricing"
            className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 px-4 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            {expired ? "Xem gói khác" : "Nâng cấp gói"}
          </Link>
        </div>

        <p className="mt-2 text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-500">
          Gia hạn tạo gói mới, cộng thêm 6 tháng (180 ngày) tính từ ngày hết hạn
          hiện tại.
        </p>

        {renewNotice && (
          <p className="mt-2 text-[11px] font-medium text-[#98c379]">
            {renewNotice}
          </p>
        )}

        {renewError && (
          <p className="mt-2 text-[11px] text-[#e06c75]">{renewError}</p>
        )}
      </div>
    </div>
  );
}
