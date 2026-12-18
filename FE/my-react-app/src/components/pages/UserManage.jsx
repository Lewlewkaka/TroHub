import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import UserInformation from "../ui/UserInfo";
import { Users, CheckCircle2, AlertCircle, Bell, Loader2 } from "lucide-react";
import api from "../util/api";

const TABS = [
  { id: "LANDLORD", label: "Chủ trọ" },
  { id: "TENANT", label: "Người dùng" },
  { id: "PENDING", label: "Đang chờ duyệt" },
];

const toPaymentState = (status) =>
  status === "PAID" ? "yes" : status === "UNPAID" ? "no" : "none";

export default function UserManage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [role, setRole] = useState("LANDLORD");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [remindingId, setRemindingId] = useState(null);
  const [remindingAll, setRemindingAll] = useState(false);
  const [remindNotice, setRemindNotice] = useState("");
  const [remindError, setRemindError] = useState("");

  useEffect(() => {
    const userStr = localStorage.getItem("trohub_user");
    const token = userStr ? JSON.parse(userStr)?.access_token : null;
    if (!token) return;

    setLoading(true);
    setUsers([]);

    const endpoint = `http://localhost:8000/admin/user/list?type=${role}`;

    fetch(endpoint, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.data || [];
        setUsers(list);
      })
      .catch((err) => {
        console.error("Lỗi load users:", err);
        setUsers([]);
      })
      .finally(() => setLoading(false));
  }, [role]);

  const mappedUsers = useMemo(() => {
    return users.map((u) => {
      const avatar = u.avatar || null;

      if (role === "TENANT") {
        if (u.role === "LANDLORD") {
          return {
            id: u.id,
            name: u.name,
            avatar,
            role: "LANDLORD",
            date_in: u.createdAt
              ? new Date(u.createdAt).toLocaleDateString("vi-VN")
              : "—",
            loaiphong: u.categoryName,
            thanh_toan: toPaymentState(u.paymentStatus),
            phone: u.phone,
            room_number: u.houseName,
            email: u.email,
            monthly_payment: u.monthlyPayment ?? 0,
          };
        }
        return {
          id: u.id,
          name: u.name,
          avatar,
          role: "TENANT",
          date_in: u.startDate
            ? new Date(u.startDate).toLocaleDateString("vi-VN")
            : "—",
          loaiphong: u.categoryName,
          thanh_toan: toPaymentState(u.paymentStatus),
          phone: u.phone,
          room_number: u.roomName ? u.roomName : "Chưa xếp phòng",
          email: u.email,
        };
      }

      if (role === "LANDLORD") {
        return {
          id: u.id,
          name: u.name,
          avatar,
          role: "LANDLORD",
          date_in: u.createdAt
            ? new Date(u.createdAt).toLocaleDateString("vi-VN")
            : "—",
          loaiphong: u.packageName,
          thanh_toan: toPaymentState(u.paymentStatus),
          phone: u.phone,
          room_number: `${u.houseCount} dãy trọ`,
          email: u.email,
          monthly_payment: u.monthlyPayment ?? 0,
        };
      }

      return {
        id: u.id,
        name: u.name,
        avatar,
        role: u.role,
        date_in: u.createdAt
          ? new Date(u.createdAt).toLocaleDateString("vi-VN")
          : "—",
        loaiphong: u.role,
        thanh_toan: "none",
        phone: u.phone,
        room_number: `Đăng ký ${u.role}`,
        email: u.email,
      };
    });
  }, [users, role]);

  const filteredUsers = useMemo(() => {
    return mappedUsers.filter((user) => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        !q ||
        user.name.toLowerCase().includes(q) ||
        (user.phone && user.phone.includes(q)) ||
        (user.room_number && user.room_number.toLowerCase().includes(q));

      const isPaid = user.thanh_toan === "yes";
      const isUnpaid = user.thanh_toan === "no";
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "paid" && isPaid) ||
        (statusFilter === "unpaid" && isUnpaid);

      return matchesSearch && matchesStatus;
    });
  }, [mappedUsers, searchTerm, statusFilter]);

  const totalPaid = mappedUsers.filter((u) => u.thanh_toan === "yes").length;
  const totalUnpaid = mappedUsers.filter((u) => u.thanh_toan === "no").length;

  const handleRemind = async (user) => {
    if (remindingId === user.id) return;
    setRemindingId(user.id);
    setRemindNotice("");
    setRemindError("");
    try {
      const packageInfo =
        user.loaiphong && user.loaiphong !== "Chưa đăng ký gói"
          ? ` (${user.loaiphong})`
          : "";
      await api.post("/notifications", {
        title: "Nhắc đóng phí gói dịch vụ tháng này",
        content: `Kính gửi ${user.name}, phí gói hệ thống tháng này${packageInfo} chưa được thanh toán. Vui lòng thanh toán sớm để tránh gián đoạn dịch vụ và đóng băng dữ liệu.`,
        type: "BILLING",
        receiverIds: [user.id],
      });
      setRemindNotice(`Đã gửi nhắc nợ cho ${user.name}.`);
    } catch (err) {
      setRemindError(err.message || "Gửi nhắc nợ không thành công");
    } finally {
      setRemindingId(null);
    }
  };

  const handleRemindAll = async () => {
    if (remindingAll || role !== "LANDLORD") return;
    setRemindingAll(true);
    setRemindNotice("");
    setRemindError("");
    try {
      const result = await api.post("/notifications/remind-unpaid", {});
      if (result?.count > 0) {
        setRemindNotice(
          `Đã gửi nhắc nợ cho ${result.count} chủ trọ chưa thanh toán.`
        );
      } else {
        setRemindNotice(
          result?.message || "Không có chủ trọ nào cần nhắc"
        );
      }
    } catch (err) {
      setRemindError(err.message || "Gửi nhắc nợ không thành công");
    } finally {
      setRemindingAll(false);
    }
  };

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Danh sách người dùng
            </h1>
            <span className="rounded-md bg-[#61afef]/10 px-2.5 py-0.5 text-xs font-semibold text-[#2b6cb0] border border-[#61afef]/30 dark:text-[#61afef]">
              {mappedUsers.length} người
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Quản lý thông tin cá nhân, phòng ở và tình trạng thanh toán
          </p>
        </div>

        {role === "LANDLORD" && (
          <button
            type="button"
            onClick={handleRemindAll}
            disabled={remindingAll || loading}
            title="Gửi thông báo nhắc nợ đến tất cả chủ trọ chưa thanh toán"
            className="inline-flex items-center gap-2 self-start rounded-md border border-[#e06c75]/30 bg-[#e06c75]/5 px-4 py-2.5 text-sm font-semibold text-[#c0392b] shadow-sm transition hover:bg-[#e06c75]/10 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 sm:self-auto dark:border-[#e06c75]/30 dark:bg-[#e06c75]/10 dark:text-[#e06c75] dark:hover:bg-[#e06c75]/20"
          >
            {remindingAll ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Bell className="h-4 w-4" />
            )}
            {remindingAll ? "Đang gửi..." : "Nhắc tất cả"}
          </button>
        )}
      </div>

      
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex items-center gap-2.5 p-3 rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm">
          <Users className="h-5 w-5 shrink-0 text-[#2b6cb0] dark:text-[#61afef]" strokeWidth={1.6} />
          <div>
            <span className="text-xs text-gray-600 dark:text-gray-300 font-medium">
              Tổng
            </span>
            <h3 className="text-base font-bold text-gray-900 dark:text-white">
              {mappedUsers.length}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2.5 p-3 rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2f7d32] dark:text-[#98c379]" strokeWidth={1.6} />
          <div>
            <span className="text-xs text-gray-600 dark:text-gray-300 font-medium">
              Đã thanh toán
            </span>
            <h3 className="text-base font-bold text-[#2f7d32] dark:text-[#98c379]">
              {totalPaid} người
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2.5 p-3 rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm">
          <AlertCircle className="h-5 w-5 shrink-0 text-[#c0392b] dark:text-[#e06c75]" strokeWidth={1.6} />
          <div>
            <span className="text-xs text-gray-600 dark:text-gray-300 font-medium">
              Chưa thanh toán
            </span>
            <h3 className="text-base font-bold text-[#c0392b] dark:text-[#e06c75]">
              {totalUnpaid} người
            </h3>
          </div>
        </div>
      </div>

      
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex items-center gap-1 rounded-md bg-slate-100/80 p-1 dark:bg-neutral-800/60 border border-slate-200/60 dark:border-neutral-800">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setRole(tab.id);
                setRemindNotice("");
                setRemindError("");
              }}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-all duration-200 cursor-pointer ${
                role === tab.id
                  ? "bg-white dark:bg-neutral-900 text-slate-900 dark:text-white shadow-sm ring-1 ring-black/5 dark:ring-white/10"
                  : "text-slate-600 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Tìm tên, SĐT, phòng/dãy..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-9 px-3 text-xs rounded-md border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#61afef]/20 transition"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-3 text-xs font-semibold rounded-md border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 text-slate-700 dark:text-neutral-300 focus:outline-none cursor-pointer"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="paid">Đã thanh toán</option>
            <option value="unpaid">Chưa thanh toán</option>
          </select>
        </div>
      </div>

      
      {remindNotice && (
        <div className="rounded-md border border-[#98c379]/30 bg-[#98c379]/10 px-4 py-3 text-sm text-[#98c379]">
          {remindNotice}
        </div>
      )}

      {remindError && (
        <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-4 py-3 text-sm text-[#e06c75]">
          {remindError}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 text-center">
          <Loader2 className="w-8 h-8 text-[#61afef] animate-spin mb-3" />
          <p className="text-xs text-gray-600 dark:text-gray-400">Đang tải dữ liệu...</p>
        </div>
      ) : filteredUsers.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredUsers.map((user) => (
            <UserInformation
              key={user.id}
              user={user}
              onClick={() =>
                navigate(`/admin/usersmanage/${user.id}`, { state: { user } })
              }
              onRemind={
                role === "LANDLORD" && user.thanh_toan === "no"
                  ? handleRemind
                  : undefined
              }
              reminding={remindingId === user.id}
              actionButton={
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/admin/usersmanage/${user.id}`, {
                      state: { user },
                    });
                  }}
                  className="text-xs font-semibold text-slate-600 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-300 transition cursor-pointer"
                >
                  Chi tiết ➔
                </button>
              }
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-12 text-center rounded-md bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
          <Users className="w-12 h-12 text-gray-600 dark:text-gray-600 mb-3" />
          <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">
            Không có dữ liệu
          </h3>
          <p className="text-xs text-gray-600 dark:text-gray-500 mt-1">
            Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái
          </p>
        </div>
      )}
    </div>
  );
}
