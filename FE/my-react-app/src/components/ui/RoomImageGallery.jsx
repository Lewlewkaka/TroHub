import React, { useState, useEffect } from "react";
import { Camera, X, ChevronLeft, ChevronRight } from "lucide-react";

/**
 * RoomImageGallery: Component hiển thị thư viện 3 ảnh dạng lưới nhỏ gọn
 * và modal Lightbox phóng to xem chi tiết ảnh.
 */
export default function RoomImageGallery({ images = [], roomName = "Phòng trọ" }) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  // Chuẩn hóa 3 ảnh (fallback nếu danh sách ít hơn 3)
  const displayImages = images.length >= 3 ? images.slice(0, 3) : [
    images[0] || { id: "1", url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80", caption: "Không gian phòng chính" },
    images[1] || { id: "2", url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80", caption: "Góc học tập & làm việc" },
    images[2] || { id: "3", url: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=80", caption: "Nhà vệ sinh sạch sẽ khép kín" },
  ];

  // Phím tắt bàn phím cho Lightbox (Escape để đóng, Mũi tên trái/phải để chuyển ảnh)
  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") {
        setActivePhotoIdx((prev) => (prev === displayImages.length - 1 ? 0 : prev + 1));
      }
      if (e.key === "ArrowLeft") {
        setActivePhotoIdx((prev) => (prev === 0 ? displayImages.length - 1 : prev - 1));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, displayImages.length]);

  return (
    <>
      {/* KHỐI LƯỚI 3 ẢNH GỌN GÀNG (HEIGHT ~ 260px - 300px) */}
      <div className="relative rounded-2xl overflow-hidden border border-gray-100 dark:border-neutral-800 bg-gray-100 dark:bg-neutral-900 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 p-2 h-[220px] sm:h-[260px] lg:h-[300px]">
          {/* Ảnh lớn bên trái (chiếm 2 cột) */}
          <div
            onClick={() => {
              setActivePhotoIdx(0);
              setLightboxOpen(true);
            }}
            className="md:col-span-2 relative h-full rounded-xl overflow-hidden cursor-pointer group"
          >
            <img
              src={displayImages[0]?.url}
              alt={displayImages[0]?.caption || roomName}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
            <div className="absolute bottom-3 left-3 text-white text-xs font-medium drop-shadow-md hidden sm:block">
              {displayImages[0]?.caption}
            </div>
          </div>

          {/* 2 Ảnh phụ xếp chồng bên phải (chiếm 1 cột) */}
          <div className="flex flex-col gap-2 h-full">
            {/* Ảnh nhỏ phía trên */}
            <div
              onClick={() => {
                setActivePhotoIdx(1);
                setLightboxOpen(true);
              }}
              className="relative flex-1 rounded-xl overflow-hidden cursor-pointer group"
            >
              <img
                src={displayImages[1]?.url}
                alt={displayImages[1]?.caption || "Ảnh 2"}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              />
              <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
            </div>

            {/* Ảnh nhỏ phía dưới + Nút xem tất cả */}
            <div
              onClick={() => {
                setActivePhotoIdx(2);
                setLightboxOpen(true);
              }}
              className="relative flex-1 rounded-xl overflow-hidden cursor-pointer group"
            >
              <img
                src={displayImages[2]?.url}
                alt={displayImages[2]?.caption || "Ảnh 3"}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />

              {/* Nút Xem ảnh */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActivePhotoIdx(0);
                  setLightboxOpen(true);
                }}
                className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gray-900/80 hover:bg-gray-900 text-white text-[11px] font-semibold backdrop-blur-md border border-white/20 shadow-md transition active:scale-95 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Xem 3 ảnh</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL LIGHTBOX XEM CHI TIẾT ẢNH */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 transition-opacity animate-in fade-in duration-200"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Nút đóng */}
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute -top-10 right-0 p-2 text-white/80 hover:text-white rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Khung ảnh chính trong lightbox */}
            <div className="relative w-full max-h-[70vh] flex items-center justify-center overflow-hidden rounded-2xl">
              <img
                src={displayImages[activePhotoIdx]?.url}
                alt={displayImages[activePhotoIdx]?.caption}
                className="max-h-[70vh] w-auto max-w-full object-contain rounded-xl shadow-2xl"
              />

              {/* Nút lùi */}
              <button
                type="button"
                onClick={() =>
                  setActivePhotoIdx((prev) =>
                    prev === 0 ? displayImages.length - 1 : prev - 1
                  )
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/80 text-white backdrop-blur-sm transition cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* Nút tới */}
              <button
                type="button"
                onClick={() =>
                  setActivePhotoIdx((prev) =>
                    prev === displayImages.length - 1 ? 0 : prev + 1
                  )
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/80 text-white backdrop-blur-sm transition cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Caption & chỉ số ảnh */}
            <div className="w-full text-center text-white mt-3 space-y-1">
              <p className="text-sm font-medium text-white/90">
                {displayImages[activePhotoIdx]?.caption}
              </p>
              <span className="text-xs text-white/60">
                Ảnh {activePhotoIdx + 1} / {displayImages.length}
              </span>
            </div>

            {/* 3 Thumbnails thu nhỏ */}
            <div className="flex items-center gap-2 mt-3">
              {displayImages.map((img, idx) => (
                <button
                  key={img.id || idx}
                  type="button"
                  onClick={() => setActivePhotoIdx(idx)}
                  className={`relative h-12 w-16 shrink-0 rounded-lg overflow-hidden border-2 transition cursor-pointer ${
                    activePhotoIdx === idx
                      ? "border-amber-500 scale-105"
                      : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
