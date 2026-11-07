import React from "react";
import { Star } from "lucide-react";

const fmtDate = (iso) => {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    return isNaN(d.getTime()) ? iso : d.toLocaleDateString("vi-VN");
  } catch {
    return iso;
  }
};

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

/**
 * StarRating: hàng sao dùng chung cho Review_Card và Review_Block.
 * Hỗ trợ điểm lẻ (VD: 4.5) bằng cách tô nửa sao qua gradient.
 */
export function StarRating({ value = 0, size = "sm", className = "" }) {
  const rating = Math.max(0, Math.min(5, Number(value) || 0));
  const sizeClass = size === "lg" ? "h-5 w-5" : size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";

  return (
    <div className={`flex items-center gap-0.5 ${className}`} aria-label={`${rating}/5 sao`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const fillPercent = Math.max(0, Math.min(1, rating - star + 1)) * 100;
        return (
          <span key={star} className="relative inline-flex">
            <Star className={`${sizeClass} text-neutral-300 dark:text-neutral-600`} />
            {fillPercent > 0 && (
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fillPercent}%` }}
              >
                <Star
                  className={`${sizeClass} fill-amber-400 text-amber-400`}
                />
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

/**
 * Review_Card: một đánh giá của người thuê.
 * Props: review = { id, rating, comment, createdAt, tenant: { name, avatar } }
 */
export default function ReviewCard({ review }) {
  if (!review) return null;

  const name = review.tenant?.name || review.tenantName || "Người thuê ẩn danh";
  const avatar = review.tenant?.avatar || review.avatar;
  const rating = Number(review.rating) || 0;

  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-start gap-3">
        {avatar ? (
          <img
            src={avatar}
            alt={name}
            className="h-10 w-10 shrink-0 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-100 to-orange-100 text-sm font-bold text-emerald-700 dark:from-emerald-950 dark:to-orange-950 dark:text-emerald-300">
            {getInitials(name)}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <h4 className="truncate text-sm font-bold text-neutral-950 dark:text-white">
              {name}
            </h4>
            <span className="text-[11px] font-medium text-neutral-400 dark:text-neutral-500">
              {fmtDate(review.createdAt)}
            </span>
          </div>

          <div className="mt-1 flex items-center gap-1.5">
            <StarRating value={rating} size="sm" />
            <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">
              {rating}/5
            </span>
          </div>
        </div>
      </div>

      {review.comment ? (
        <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
          {review.comment}
        </p>
      ) : (
        <p className="text-sm italic text-neutral-400 dark:text-neutral-500">
          Người thuê không để lại nội dung.
        </p>
      )}
    </article>
  );
}
