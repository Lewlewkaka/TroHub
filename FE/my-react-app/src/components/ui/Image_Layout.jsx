import React from "react";

export default function ImageGrid({ images = [], className = "" }) {
  const displayImages =
    images.length > 0
      ? images
      : ["https://via.placeholder.com/400x300?text=No+Image"];

  const count = displayImages.length;

  return (
    <div
      className={`relative rounded-lg overflow-hidden flex gap-1 bg-gray-100 dark:bg-neutral-800 ${className}`}
    >
      {/* 1 ẢNH */}
      {count === 1 && (
        <img
          src={displayImages[0]}
          alt="room"
          className="w-full h-full object-cover"
        />
      )}

      {/* TỪ 2 ẢNH TRỞ LÊN */}
      {count >= 2 && (
        <>
          <div className="relative w-2/3 h-full">
            <img
              src={displayImages[0]}
              alt="room"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col w-1/3 h-full gap-1">
            {count === 2 && (
              <img
                src={displayImages[1]}
                alt="room"
                className="w-full h-full object-cover"
              />
            )}
            {count >= 3 && (
              <>
                <img
                  src={displayImages[1]}
                  alt="room"
                  className="w-full h-1/2 object-cover"
                />
                <div className="relative w-full h-1/2">
                  <img
                    src={displayImages[2]}
                    alt="room"
                    className="w-full h-full object-cover"
                  />
                  {count > 3 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-xs font-bold">
                      +{count - 3}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
