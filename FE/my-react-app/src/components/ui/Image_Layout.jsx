import React from "react";
import { ImageOff } from "lucide-react";

const getUrl = (img) =>
  typeof img === "string" ? img : img?.url || img?.src || "";

const getAlt = (img, fallback) =>
  (typeof img === "object" && img?.caption) || fallback;

/**
 * ImageGrid: khung ảnh bố cục 1 lớn + 2 nhỏ (kiểu Airbnb/Chợ Tốt).
 * Hỗ trợ ảnh dạng string hoặc object { url, caption }.
 * onImageClick(index) được gọi khi bấm vào một ảnh.
 */
export default function ImageGrid({
  images = [],
  className = "",
  onImageClick,
}) {
  const urls = images.map(getUrl).filter(Boolean);
  const count = urls.length;
  const clickable = typeof onImageClick === "function";
  const clickProps = (index) => ({
    onClick: clickable ? () => onImageClick(index) : undefined,
    role: clickable ? "button" : undefined,
    tabIndex: clickable ? 0 : undefined,
    onKeyDown: clickable
      ? (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onImageClick(index);
          }
        }
      : undefined,
  });

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-neutral-100 p-1.5 dark:bg-neutral-800 ${className}`}
    >
      {count === 0 ? (
        /* Không có ảnh: khung placeholder gọn gàng */
        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-xl bg-gradient-to-br from-neutral-100 to-neutral-200 text-neutral-400 dark:from-neutral-800 dark:to-neutral-900 dark:text-neutral-500">
          <ImageOff className="h-7 w-7" />
          <span className="text-[11px] font-medium">Chưa có ảnh</span>
        </div>
      ) : count === 1 ? (
        /* 1 ẢNH: phủ kín khung */
        <div
          {...clickProps(0)}
          className={`group h-full w-full overflow-hidden rounded-xl ${
            clickable ? "cursor-pointer" : ""
          }`}
        >
          <img
            src={urls[0]}
            alt={getAlt(images[0], "Ảnh phòng")}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </div>
      ) : (
        /* 2 ẢNH TRỞ LÊN: trái lớn 2/3, phải 1/3 xếp dọc */
        <div className="grid h-full w-full grid-cols-3 grid-rows-2 gap-1.5">
          {/* Ảnh chính */}
          <div
            {...clickProps(0)}
            className={`group relative col-span-2 row-span-2 overflow-hidden rounded-xl ${
              clickable ? "cursor-pointer" : ""
            }`}
          >
            <img
              src={urls[0]}
              alt={getAlt(images[0], "Ảnh chính")}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </div>

          {/* Ảnh phụ 1 */}
          <div
            {...clickProps(1)}
            className={`group relative overflow-hidden rounded-xl ${
              count === 2 ? "row-span-2" : "row-span-1"
            } ${clickable ? "cursor-pointer" : ""}`}
          >
            <img
              src={urls[1]}
              alt={getAlt(images[1], "Ảnh phụ 1")}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          </div>

          {/* Ảnh phụ 2 + lớp phủ số ảnh còn lại */}
          {count >= 3 && (
            <div
              {...clickProps(2)}
              className={`group relative row-span-1 overflow-hidden rounded-xl ${
                clickable ? "cursor-pointer" : ""
              }`}
            >
              <img
                src={urls[2]}
                alt={getAlt(images[2], "Ảnh phụ 2")}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
              {count > 3 && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-sm font-bold text-white backdrop-blur-[1px] transition-colors group-hover:bg-black/45">
                  +{count - 3}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
