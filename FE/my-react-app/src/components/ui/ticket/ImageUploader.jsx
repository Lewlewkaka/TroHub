import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";

export default function ImageUploader({
  files = [],
  onChange,
  label = "Hình ảnh đính kèm",
}) {
  const inputRef = useRef(null);
  const [previews, setPreviews] = useState([]);

  useEffect(() => {
    const items = files.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    setPreviews(items);
    return () => items.forEach((item) => URL.revokeObjectURL(item.url));
  }, [files]);

  const handlePick = (e) => {
    const picked = Array.from(e.target.files || []);
    if (picked.length > 0) {
      onChange([...files, ...picked]);
    }
    e.target.value = "";
  };

  const handleRemove = (index) => {
    onChange(files.filter((_, i) => i !== index));
  };

  return (
    <div>
      {label && (
        <label className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}

      <div className="flex flex-wrap gap-2">
        {previews.map((item, index) => (
          <div
            key={item.url}
            className="group relative h-16 w-16 overflow-hidden rounded-md border border-gray-200 dark:border-neutral-700"
          >
            <img
              src={item.url}
              alt=""
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => handleRemove(index)}
              title="Xoá ảnh"
              className="absolute right-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white opacity-0 transition group-hover:opacity-100"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex h-16 w-16 flex-col items-center justify-center gap-1 rounded-md border border-dashed border-gray-300 text-gray-500 transition hover:border-[#61afef] hover:text-[#61afef] dark:border-neutral-700 dark:text-neutral-400"
        >
          <ImagePlus className="h-4 w-4" />
          <span className="text-[10px] font-medium">Thêm ảnh</span>
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handlePick}
      />
    </div>
  );
}
