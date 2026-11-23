import { useEffect, useState } from "react";
import { Loader2, Star } from "lucide-react";
import api from "../../util/api";

const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("vi-VN");
};

export default function PortalReviewCard({ enabled }) {
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(enabled);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!enabled) return undefined;

    let cancelled = false;

    const loadReviews = async () => {
      setIsLoading(true);
      setError("");
      try {
        const data = await api.get("/review/me");
        if (cancelled) return;
        setReviews(Array.isArray(data) ? data : []);
      } catch (err) {
        if (cancelled) return;
        setReviews([]);
        setError(err.message || "Không tải được đánh giá");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadReviews();
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  if (!enabled) return null;

  const review = reviews[0];
  const rating = Number(review?.rating) || 0;

  return (
    <section className="mt-8 rounded-md border border-neutral-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Star className="h-4 w-4 fill-[#e5c07b] text-[#e5c07b]" />
          <h2 className="text-sm font-semibold text-neutral-950 dark:text-white">
            Đánh giá của bạn
          </h2>
        </div>
        {review && (
          <span className="text-[11px] text-neutral-600 dark:text-neutral-500">
            {formatDate(review.createdAt)}
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="mt-3 flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#61afef]" />
          Đang tải đánh giá...
        </div>
      ) : error ? (
        <p className="mt-3 text-xs text-[#e06c75]">{error}</p>
      ) : review ? (
        <div className="mt-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-3.5 w-3.5 ${
                    star <= rating
                      ? "fill-[#e5c07b] text-[#e5c07b]"
                      : "fill-neutral-200 text-neutral-300 dark:fill-neutral-700 dark:text-neutral-600"
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-semibold text-neutral-900 dark:text-white">
              {rating > 0 ? `${rating}/5` : "Chưa chấm điểm"}
            </span>
            {(review.roomName || review.houseName) && (
              <span className="text-[11px] text-neutral-600 dark:text-neutral-400">
                {[review.roomName, review.houseName].filter(Boolean).join(" · ")}
              </span>
            )}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
            {review.comment || "Bạn không để lại nhận xét."}
          </p>
        </div>
      ) : (
        <p className="mt-3 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
          Bạn chưa gửi đánh giá nào. Vào Hồ sơ → Phòng đang thuê để đánh giá phòng
          bạn đang ở.
        </p>
      )}
    </section>
  );
}
