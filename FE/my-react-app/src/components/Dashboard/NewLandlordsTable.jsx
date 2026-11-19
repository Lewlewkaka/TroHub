import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, XCircle, ArrowUpRight, Mail, Phone } from "lucide-react";

export default function NewLandlordsTable() {
  const navigate = useNavigate();
  const [landlords, setLandlords] = useState([]);
  const [loading, setLoading] = useState(true);

  const getToken = () => {
    const userStr = localStorage.getItem("trohub_user");
    if (!userStr) return null;
    try {
      return JSON.parse(userStr)?.access_token || userStr;
    } catch {
      return userStr;
    }
  };

  const fetchPendingLandlords = async () => {
    const token = getToken();
    if (!token) return;

    try {
      const response = await fetch("http://localhost:8000/admin/dashboard/pending-landlords", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const res = await response.json();
      
      const list = Array.isArray(res) ? res : (res?.data || []);
      setLandlords(list);
    } catch (error) {
      console.error("Lỗi fetch pending landlords:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingLandlords();
  }, []);

  const handleApprove = async (id, name) => {
    if (!window.confirm(`Duyệt tài khoản landlord "${name}"?`)) return;

    const token = getToken();
    try {
      const response = await fetch(`http://localhost:8000/admin/user/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "ACTIVE" }),
      });

      if (response.ok) {
        alert(`Đã duyệt thành công: ${name}`);
        fetchPendingLandlords();
      } else {
        const error = await response.json().catch(() => null);
        alert(error?.detail || "Có lỗi xảy ra khi duyệt!");
      }
    } catch (err) {
      console.error("Lỗi approve:", err);
    }
  };

  const handleReject = async (id, name) => {
    const reason = window.prompt(`Lý do từ chối "${name}"?`);
    if (!reason) return;

    const token = getToken();
    try {
      const response = await fetch(`http://localhost:8000/admin/user/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "BANNED" }),
      });

      if (response.ok) {
        alert(`Đã từ chối: ${name}`);
        fetchPendingLandlords();
      } else {
        const error = await response.json().catch(() => null);
        alert(error?.detail || "Có lỗi xảy ra khi từ chối!");
      }
    } catch (err) {
      console.error("Lỗi reject:", err);
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-center text-xs text-gray-600 dark:text-gray-400">
        Đang tải danh sách chờ duyệt...
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-between rounded-md border border-gray-100 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <div>
        
        <div className="mb-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Yêu cầu đăng ký mới
              </h2>
              <span className="rounded bg-[#e5c07b]/10 border border-[#e5c07b]/20 px-2 py-0.5 text-[10px] font-bold text-[#e5c07b] dark:border-[#e5c07b]/25">
                {landlords.length} chờ duyệt
              </span>
            </div>
            <p className="mt-0.5 text-xs text-gray-600 dark:text-gray-500">
              Chủ trọ chờ xác minh hồ sơ
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/admin/landlords?status=PENDING")}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-neutral-600 transition hover:text-neutral-700 dark:text-neutral-200 dark:hover:text-neutral-100"
          >
            Xem tất cả <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        
        <div className="space-y-3">
          {landlords.map((landlord) => (
            <div
              key={landlord.id}
              className="group flex items-center justify-between rounded border border-gray-100 p-3 transition-colors hover:bg-gray-50/70 dark:border-neutral-800 dark:hover:bg-neutral-800/50"
            >
              
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#61afef]/10 text-sm font-bold text-[#61afef] ring-1 ring-neutral-200/70 dark:ring-neutral-700/70">
                  {(landlord.name || "L").charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="truncate text-sm font-bold text-gray-900 dark:text-white">
                    {landlord.name}
                  </h4>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-gray-600 dark:text-gray-400">
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      <span className="max-w-[140px] truncate">{landlord.email}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {landlord.phone}
                    </span>
                  </div>
                </div>
              </div>

              
              <div className="ml-2 flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleApprove(landlord.id, landlord.name)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded bg-[#98c379]/10 text-[#98c379] transition hover:bg-[#98c379]/20"
                  title="Duyệt"
                >
                  <CheckCircle2 size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => handleReject(landlord.id, landlord.name)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded bg-[#e06c75]/10 text-[#e06c75] transition hover:bg-[#e06c75]/20"
                  title="Từ chối"
                >
                  <XCircle size={16} />
                </button>
              </div>
            </div>
          ))}

          {landlords.length === 0 && (
            <div className="py-8 text-center text-xs text-gray-600 dark:text-gray-500">
              Không có landlord nào chờ duyệt
            </div>
          )}
        </div>
      </div>

      
      <div className="mt-4 flex items-center justify-between border-t border-gray-50 pt-3 text-xs text-gray-600 dark:border-neutral-800 dark:text-gray-400">
        <span>
          Hiển thị <b>{landlords.length}</b> yêu cầu
        </span>
        <button
          type="button"
          onClick={() => navigate("/admin/landlords?status=PENDING")}
          className="inline-flex cursor-pointer items-center gap-1 font-semibold text-neutral-600 transition hover:text-neutral-700 dark:text-neutral-200 dark:hover:text-neutral-100"
        >
          Xem tất cả <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}