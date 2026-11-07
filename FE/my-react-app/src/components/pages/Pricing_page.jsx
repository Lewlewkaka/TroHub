import React from "react";
import { Link } from "react-router-dom";
import { Star, Zap, Crown, Info, ArrowRight } from "lucide-react";

/**
 * Trang bảng giá tĩnh (giới thiệu).
 * Các gói chỉ giới hạn theo SỐ PHÒNG, dữ liệu mô phỏng theo bảng "Package"
 * trong trohub.sql: name, price, durationDays, maxRooms, description.
 */
const PACKAGE_DURATION_DAYS = 30;

const PLANS = [
  {
    id: "basic",
    name: "Gói Cơ Bản",
    icon: Star,
    price: 99000,
    maxRooms: 10,
    description: "Phù hợp chủ trọ nhỏ, 1 nhà tối đa 10 phòng.",
  },
  {
    id: "pro",
    name: "Gói Pro",
    icon: Zap,
    price: 299000,
    maxRooms: 50,
    description: "Quản lý nhiều nhà, tối đa 50 phòng, đầy đủ tính năng.",
  },
  {
    id: "enterprise",
    name: "Gói Enterprise",
    icon: Crown,
    price: 999000,
    maxRooms: null,
    description: "Cho chuỗi nhà trọ lớn, không giới hạn tính năng nâng cao.",
  },
];

const formatPrice = (value) => Number(value || 0).toLocaleString("vi-VN");

function PlanCard({ plan }) {
  const Icon = plan.icon;

  return (
    <article className="flex h-full min-h-[360px] flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow duration-200 hover:shadow-md sm:p-7 dark:border-neutral-800 dark:bg-neutral-900">
      {/* Icon + tên gói */}
      <div className="flex items-center gap-3.5">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-neutral-800 dark:text-neutral-300">
          <Icon className="h-5 w-5" />
        </span>
        <h2 className="text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
          {plan.name}
        </h2>
      </div>

      {/* Mô tả */}
      <p className="mt-4 min-h-[48px] text-sm leading-relaxed text-slate-500 sm:text-[15px] dark:text-neutral-400">
        {plan.description}
      </p>

      {/* Đơn giá */}
      <div className="mt-6 rounded-xl border border-slate-100 bg-slate-50/70 px-5 py-4 dark:border-neutral-800 dark:bg-neutral-800/40">
        <p className="text-xs text-slate-500 dark:text-neutral-400">Đơn giá:</p>
        <p className="mt-1.5 whitespace-nowrap text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {formatPrice(plan.price)} đ
          <span className="ml-1.5 text-sm font-medium tracking-normal text-slate-500 dark:text-neutral-400">
            / tháng
          </span>
        </p>
      </div>

      {/* Giới hạn phòng + thời hạn gói */}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400 dark:text-neutral-500">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600 dark:bg-neutral-800 dark:text-neutral-300">
          {plan.maxRooms ? `Tối đa ${plan.maxRooms} phòng` : "Không giới hạn phòng"}
        </span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600 dark:bg-neutral-800 dark:text-neutral-300">
          {PACKAGE_DURATION_DAYS} ngày
        </span>
      </div>

      {/* Hành động */}
      <div className="mt-auto flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-5 dark:border-neutral-800">
        <a
          href="mailto:support@trohub.vn"
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
        >
          Tư vấn
        </a>
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-neutral-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800 active:scale-95 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white"
        >
          Đăng ký
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}

export default function PricingPage() {
  return (
    <main className="bg-neutral-50 py-16 sm:py-24 dark:bg-neutral-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Tiêu đề */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
            <Info className="h-3.5 w-3.5" />
            Chỉ giới hạn theo số phòng · Không phí ẩn
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Bảng giá phù hợp cho mọi quy mô nhà trọ
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-500 dark:text-neutral-400">
            Chọn gói theo số phòng bạn đang quản lý. Đăng ký trong 30 giây và
            trải nghiệm miễn phí 30 ngày cùng Trọ Hub.
          </p>
        </div>

        {/* Danh sách gói */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </div>

        {/* Ghi chú */}
        <div className="mt-8 flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-neutral-400">
          <Info className="h-4 w-4" />
          <span>Giá dịch vụ chưa bao gồm VAT.</span>
        </div>
      </div>
    </main>
  );
}
