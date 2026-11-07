import React, { useMemo } from "react";
import { MessageSquareQuote, Star } from "lucide-react";
import ReviewCard, { StarRating } from "./Review_Card";

/**
 * Review_Block: khối "Đánh giá từ người thuê".
 * Props: reviews = [{ id, rating, comment, createdAt, tenant }]
 */
export default function ReviewBlock({
  reviews = [],
  title = "Đánh giá từ người thuê",
}) {
  const { average, count } = useMemo(() => {
    const valid = reviews.filter((r) => Number(r.rating) > 0);
    const total = valid.reduce((sum, r) => sum + Number(r.rating), 0);
    return {
      average: valid.length ? total / valid.length : 0,
      count: reviews.length,
    };
  }, [reviews]);

  return (
    <section className="mb-8">
      {/* Header */}
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
            Đánh giá
          </p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            {title}
          </h2>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {count > 0
              ? `Có ${count} đánh giá từ người đã thuê phòng`
              : "Chưa có đánh giá nào cho phòng này"}
          </p>
        </div>

        {count > 0 && (
          <div className="flex items-center gap-3 rounded-xl border border-neutral-200/80 bg-neutral-50 px-4 py-2.5 dark:border-neutral-800 dark:bg-neutral-800/50">
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {average.toFixed(1)}
            </span>
            <div className="flex flex-col gap-0.5">
              <StarRating value={average} size="md" />
              <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                {count} đánh giá
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Danh sách review */}
      {count === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-neutral-50/60 px-6 py-12 text-center dark:border-neutral-700 dark:bg-neutral-800/30">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-neutral-400 shadow-xs dark:bg-neutral-900 dark:text-neutral-500">
            <MessageSquareQuote className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-neutral-800 dark:text-neutral-200">
            Chưa có đánh giá
          </h3>
          <p className="mt-1 max-w-xs text-xs text-neutral-500 dark:text-neutral-400">
            Những người đã thuê phòng sẽ để lại đánh giá tại đây sau khi kết
            thúc hợp đồng.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      )}

      {/* Ghi chú */}
      {count > 0 && (
        <p className="mt-4 flex items-center gap-1.5 text-[11px] text-neutral-400 dark:text-neutral-500">
          <Star className="h-3 w-3" />
          Đánh giá được thu thập từ những người đã thuê phòng trên Trọ Hub.
        </p>
      )}
    </section>
  );
}
