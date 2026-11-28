import React, { useState, useCallback, useRef } from "react";
import { Upload, Image, Trash2, Download } from "lucide-react";

export default function ImageUploadPage() {
  const [files, setFiles] = useState([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const accept = "image/jpeg,image/png,image/webp,image/gif";

  const addFiles = useCallback((fileList) => {
    const now = Date.now();
    const added = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (added.length === 0) return;
    setFiles((prev) => [
      ...prev,
      ...added.map((f) => ({
        id: `${now}-${Math.random().toString(36).slice(2)}`,
        file: f,
        url: URL.createObjectURL(f),
        name: f.name,
        size: f.size,
        type: f.type,
        progress: 0,
        status: "idle",
      })),
    ]);
  }, []);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const handleFileChange = (e) => {
    if (e.target.files) addFiles(e.target.files);
  };

  const simulateUpload = (id) => {
    setFiles((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, status: "uploading", progress: 0 } : f
      )
    );
    let p = 0;
    const iv = setInterval(() => {
      p += 13;
      if (p >= 100) {
        p = 100;
        clearInterval(iv);
        setFiles((prev) =>
          prev.map((f) =>
            f.id === id ? { ...f, status: "done", progress: 100 } : f
          )
        );
      } else {
        setFiles((prev) =>
          prev.map((f) => (f.id === id ? { ...f, progress: p } : f))
        );
      }
    }, 120);
  };

  const handleUpload = () => {
    const pending = files.filter((f) => f.status === "idle");
    if (pending.length === 0) return;
    pending.forEach((f) => simulateUpload(f.id));
  };

  const handleRemove = (id) => {
    const f = files.find((x) => x.id === id);
    if (f && f.url) URL.revokeObjectURL(f.url);
    setFiles((prev) => prev.filter((x) => x.id !== id));
  };

  const handleDownload = (id) => {
    const f = files.find((x) => x.id === id);
    if (!f) return;
    const link = document.createElement("a");
    link.href = f.url;
    link.download = f.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-neutral-900 dark:text-gray-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-3 mb-1">
          <Upload className="h-6 w-6 text-[#61afef]" />
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Tải ảnh lên</h1>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Hỗ trợ JPG, PNG, WEBP, GIF. Kéo thả hoặc chọn tệp từ máy.
        </p>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`rounded-md border-2 border-dashed p-10 text-center transition cursor-pointer ${dragging ? "bg-[#61afef]/10 border-[#61afef] dark:bg-[#61afef]/20 dark:border-[#61afef]" : "border-gray-300 bg-gray-50 dark:border-neutral-700 dark:bg-neutral-800 hover:bg-gray-100 dark:hover:bg-neutral-800/50"}`}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            multiple
            className="hidden"
            onChange={handleFileChange}
          />
          <Image className="mx-auto mb-3 h-10 w-10 text-gray-400 dark:text-gray-500" />
          <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
            Kéo ảnh vào đây hoặc
          </p>
          <button
            onClick={() => inputRef.current.click()}
            className="mt-1 inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold text-[#61afef] hover:underline"
          >
            Chọn tệp
          </button>
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            {files.length} tệp đã chọn
          </p>
        </div>

        {files.length > 0 && (
          <div className="mt-6 rounded-md border border-gray-200 bg-white p-5 shadow-sm dark:border-neutral-800 dark:bg-neutral-800">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
                Danh sách ảnh ({files.length})
              </h2>
              <button
                onClick={handleUpload}
                disabled={files.every((f) => f.status !== "idle")}
                className="inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-zinc-800 to-zinc-900 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 transition"
              >
                <Upload className="h-3.5 w-3.5" /> Tải lên tất cả
              </button>
            </div>

            <div className="space-y-2">
              {files.map((f) => (
                <div
                  key={f.id}
                  className={`flex items-center gap-3 rounded-md border p-3 ${f.status === "done" ? "bg-[#61afef]/5 border-[#61afef]/30 dark:bg-[#61afef]/10 dark:border-[#61afef]/40" : "bg-gray-50/50 dark:bg-neutral-800/50 border-gray-200 dark:border-neutral-700"}`}
                >
                  <img src={f.url} alt={f.name} className="w-12 h-12 rounded-md object-cover border border-gray-200 dark:border-neutral-700" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{f.name}</p>
                      <span className={`text-xs font-medium ${f.status === "done" ? "text-[#98c379]" : "text-gray-500 dark:text-gray-400"}`}>{f.status === "done" ? "Hoàn tất" : f.status === "uploading" ? "Đang tải..." : "Chờ tải"}</span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {(f.size / 1024).toFixed(1)} KB · {f.type.split("/")[1]?.toUpperCase() || ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {f.status === "uploading" && (
                      <>
                        <div className="w-24 h-1.5 rounded-full bg-gray-200 dark:bg-neutral-700 overflow-hidden">
                          <div className="h-full bg-[#61afef] rounded-full" style={{ width: `${f.progress}%` }} />
                        </div>
                        <span className="text-[10px] font-bold text-[#61afef]">{f.progress}%</span>
                      </>
                    )}
                    {f.status !== "uploading" && (
                      <>
                        <button
                          onClick={() => handleDownload(f.id)}
                          className="p-1.5 text-gray-400 hover:text-[#61afef] transition rounded-md"
                          title="Tải về"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleRemove(f.id)}
                          className="p-1.5 text-[#e06c75] hover:bg-[#e06c75]/10 rounded-md transition"
                          title="Xóa"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="mt-6 text-xs text-gray-500 dark:text-gray-400 text-center">
          Ảnh chỉ được lưu trong phiên trình duyệt hiện tại, chưa gửi lên server.
        </p>
      </div>
    </div>
  );
}
