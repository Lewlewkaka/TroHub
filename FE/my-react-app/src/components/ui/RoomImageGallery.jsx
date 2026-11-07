import React, { useState, useEffect } from "react";
import { Camera, X, ChevronLeft, ChevronRight } from "lucide-react";
import ImageGrid from "./Image_Layout";

/**
 * RoomImageGallery: thư viện ảnh phòng dùng chung layout với ImageGrid
 * (1 ảnh lớn + 2 ảnh nhỏ) và modal Lightbox xem chi tiết.
 */
export default function RoomImageGallery({ images = [], roomName = "Phòng trọ" }) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  const displayImages = images;

  const openLightbox = (index = 0) => {
    setActivePhotoIdx(index);
    setLightboxOpen(true);
  };

  // Phím tắt: Escape đóng, mũi tên trái/phải chuyển ảnh
  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") {
        setActivePhotoIdx((prev) =>
          prev === displayImages.length - 1 ? 0 : prev + 1
        );
      }
      if (e.key === "ArrowLeft") {
        setActivePhotoIdx((prev) =>
          prev === 0 ? displayImages.length - 1 : prev - 1
        );
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, displayImages.length]);

  return (
    <>
      {/* KHỐI LƯỚI ẢNH */}
      <div className="relative">
        <ImageGrid
          images={displayImages}
          onImageClick={openLightbox}
          className="h-[220px] sm:h-[260px] lg:h-[300px]"
        />

        {displayImages.length > 0 && (
          <button
            type="button"
            onClick={() => openLightbox(0)}
            className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-gray-900/80 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-md backdrop-blur-md transition hover:bg-gray-900 active:scale-95"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Xem {displayImages.length} ảnh</span>
          </button>
        )}
      </div>

      {/* MODAL LIGHTBOX */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative flex w-full max-w-4xl flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute -top-10 right-0 cursor-pointer rounded-full bg-white/10 p-2 text-white/80 transition hover:bg-white/20 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative flex max-h-[70vh] w-full items-center justify-center overflow-hidden rounded-2xl">
              <img
                src={displayImages[activePhotoIdx]?.url}
                alt={displayImages[activePhotoIdx]?.caption || roomName}
                className="max-h-[70vh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
              />

              {displayImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhotoIdx((prev) =>
                        prev === 0 ? displayImages.length - 1 : prev - 1
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-black/50 p-2 text-white backdrop-blur-sm transition hover:bg-black/80"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setActivePhotoIdx((prev) =>
                        prev === displayImages.length - 1 ? 0 : prev + 1
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-black/50 p-2 text-white backdrop-blur-sm transition hover:bg-black/80"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="mt-3 w-full space-y-1 text-center text-white">
              <p className="text-sm font-medium text-white/90">
                {displayImages[activePhotoIdx]?.caption}
              </p>
              <span className="text-xs text-white/60">
                Ảnh {activePhotoIdx + 1} / {displayImages.length}
              </span>
            </div>

            {displayImages.length > 1 && (
              <div className="mt-3 flex max-w-full items-center gap-2 overflow-x-auto pb-1">
                {displayImages.map((img, idx) => (
                  <button
                    key={img.id || idx}
                    type="button"
                    onClick={() => setActivePhotoIdx(idx)}
                    className={`relative h-12 w-16 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 transition ${
                      activePhotoIdx === idx
                        ? "scale-105 border-amber-500"
                        : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={img.url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
