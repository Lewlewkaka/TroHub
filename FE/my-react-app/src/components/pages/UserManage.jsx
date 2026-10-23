import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import UserInformation from "../ui/UserInfo";
import Modal from "../ui/Modal";
import {
  Users,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Mail,
  Phone,
  Home,
  CreditCard,
  Calendar,
} from "lucide-react";

const TABS = [
  { id: "TENANT", label: "Người dùng" },
  { id: "LANDLORD", label: "Chủ trọ" },
  { id: "PENDING", label: "Đang chờ duyệt" },
];

export default function UserManage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [role, setRole] = useState("TENANT");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // ============================================================
  // FETCH dữ liệu khi tab thay đổi
  // ============================================================
  useEffect(() => {
    const userStr = localStorage.getItem("trohub_user");
    const token = userStr ? JSON.parse(userStr)?.access_token : null;
    if (!token) return;

    setLoading(true);
    setUsers([]);

    // Định tuyến API duy nhất, truyền type (TENANT, LANDLORD, PENDING) xuống Backend
    const endpoint = `http://localhost:8000/admin/user/list?type=${role}`;

    fetch(endpoint, {
      headers: { Authorization: `Bearer ${token}` },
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

  // ============================================================
  // Transform data BE → format cho UserInformation component
  // ============================================================
  const mappedUsers = useMemo(() => {
    return users.map((u) => {
      if (role === "TENANT") {
        // Tab "Người dùng" (Gồm cả Tenant và Landlord ACTIVE)
        if (u.role === "LANDLORD") {
          return {
            id: u.id,
            name: u.name,
            role: "LANDLORD",
            date_in: "—",
            loaiphong: u.categoryName, // Tên gói cước
            thanh_toan: u.paymentStatus === "PAID" ? "yes" : "no",
            phone: u.phone,
            room_number: u.houseName, // Số lượng dãy trọ
            email: u.email,
          };
        } else {
          return {
            id: u.id,
            name: u.name,
            role: "TENANT",
            date_in: u.startDate
              ? new Date(u.startDate).toLocaleDateString("vi-VN")
              : "—",
            loaiphong: u.categoryName,
            thanh_toan: u.paymentStatus === "PAID" ? "yes" : "no",
            phone: u.phone,
            room_number: u.roomName
              ? `${u.roomName} (${u.capacity || "?"}P)`
              : "Chưa xếp phòng",
            email: u.email,
          };
        }
      } else if (role === "LANDLORD") {
        // Tab "Chủ trọ" (Chỉ Landlord ACTIVE)
        return {
          id: u.id,
          name: u.name,
          role: "LANDLORD",
          date_in: "—",
          loaiphong: u.packageName,
          thanh_toan: "yes", // Mặc định hiển thị là đã thanh toán gói
          phone: u.phone,
          room_number: `${u.houseCount} dãy trọ`,
          email: u.email,
        };
      } else {
        // Tab PENDING
        return {
          id: u.id,
          name: u.name,
          role: u.role,
          date_in: u.createdAt
            ? new Date(u.createdAt).toLocaleDateString("vi-VN")
            : "—",
          loaiphong: u.role,
          thanh_toan: "no",
          phone: u.phone,
          room_number: `Đăng ký ${u.role}`,
          email: u.email,
        };
      }
    });
  }, [users, role]);

  // ============================================================
  // Filter search + status
  // ============================================================
  const filteredUsers = useMemo(() => {
    return mappedUsers.filter((user) => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        !q ||
        user.name.toLowerCase().includes(q) ||
        (user.phone && user.phone.includes(q)) ||
        (user.room_number && user.room_number.toLowerCase().includes(q));

      const isPaid = user.thanh_toan === "yes";
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "paid" && isPaid) ||
        (statusFilter === "unpaid" && !isPaid);

      return matchesSearch && matchesStatus;
    });
  }, [mappedUsers, searchTerm, statusFilter]);

  const totalPaid = mappedUsers.filter((u) => u.thanh_toan === "yes").length;
  const totalUnpaid = mappedUsers.length - totalPaid;

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Danh sách người dùng
            </h1>
            <span className="rounded-lg bg-blue-50 dark:bg-blue-950/50 px-2.5 py-0.5 text-xs font-semibold text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-800">
              {mappedUsers.length} người
            </span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Quản lý thông tin cá nhân, phòng ở và tình trạng thanh toán
          </p>
        </div>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-gray-600 dark:text-gray-300 font-medium">
              Tổng
            </span>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              {mappedUsers.length}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-gray-600 dark:text-gray-300 font-medium">
              Đã thanh toán
            </span>
            <h3 className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
              {totalPaid} người
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-gray-600 dark:text-gray-300 font-medium">
              Chưa thanh toán
            </span>
            <h3 className="text-lg font-bold text-red-600 dark:text-red-400">
              {totalUnpaid} người
            </h3>
          </div>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100/80 p-1 dark:bg-neutral-800/60 border border-slate-200/60 dark:border-neutral-800">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRole(tab.id)}
              className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-200 cursor-pointer ${
                role === tab.id
                  ? "bg-white dark:bg-neutral-900 text-slate-900 dark:text-white shadow-sm ring-1 ring-black/5 dark:ring-white/10"
                  : "text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200"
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
              className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-3 text-xs font-semibold rounded-xl border border-slate-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 text-slate-700 dark:text-neutral-300 focus:outline-none cursor-pointer"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="paid">Đã thanh toán</option>
            <option value="unpaid">Chưa thanh toán</option>
          </select>
        </div>
      </div>

      {/* LIST */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 text-center">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
          <p className="text-xs text-gray-400">Đang tải dữ liệu...</p>
        </div>
      ) : filteredUsers.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {/* bấm dô đây hiện modal chứa full thông tin của user */}
          {filteredUsers.map((user) => (
            <UserInformation
              key={user.id}
              user={user}
              onClick={() => navigate(`/admin/usersmanage/${user.id}`, { state: { user } })}
              actionButton={
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/admin/usersmanage/${user.id}`, { state: { user } });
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
        <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
          <Users className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-3" />
          <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">
            Không có dữ liệu
          </h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
            Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái
          </p>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL CHI TIẾT USER */}
      {/* ============================================================ */}
      <Modal
        isOpen={!!selectedUser} // Nếu selectedUser có data -> true -> Mở Modal
        onClose={() => setSelectedUser(null)} // Bấm nút X hoặc click ra ngoài -> Xóa state -> Đóng
        title="Hồ sơ người dùng"
        description={`Chi tiết tài khoản: ${selectedUser?.name || ""}`}
        maxWidth="max-w-md"
        footer={
          <button
            onClick={() => setSelectedUser(null)}
            className="rounded-xl bg-slate-100 px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700 transition cursor-pointer"
          >
            Đóng
          </button>
        }
      >
        {selectedUser && (
          <div className="space-y-6">
            {/* Avatar & Tên */}
            <div className="flex flex-col items-center border-b border-gray-100 dark:border-neutral-800 pb-5">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-3xl font-bold text-blue-600 dark:bg-neutral-900 dark:text-blue-400 mb-3 shadow-sm border border-blue-100 dark:border-blue-900">
                {selectedUser.name.charAt(0).toUpperCase()}
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                {selectedUser.name}
              </h3>
              <span
                className={`mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  selectedUser.role === "LANDLORD"
                    ? "bg-purple-100 text-purple-700 dark:bg-purple-950/50 dark:text-purple-400"
                    : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400"
                }`}
              >
                {selectedUser.role}
              </span>
            </div>

            {/* Thông tin chi tiết */}
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3 text-gray-600 dark:text-gray-300">
                <Mail className="w-4 h-4 mt-0.5 text-gray-400" />
                <div>
                  <p className="text-[11px] font-semibold text-gray-400 uppercase">
                    Email
                  </p>
                  <p className="font-medium">{selectedUser.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-gray-600 dark:text-gray-300">
                <Phone className="w-4 h-4 mt-0.5 text-gray-400" />
                <div>
                  <p className="text-[11px] font-semibold text-gray-400 uppercase">
                    Số điện thoại
                  </p>
                  <p className="font-medium">{selectedUser.phone}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-gray-600 dark:text-gray-300">
                <Home className="w-4 h-4 mt-0.5 text-gray-400" />
                <div>
                  <p className="text-[11px] font-semibold text-gray-400 uppercase">
                    {selectedUser.role === "LANDLORD"
                      ? "Dãy trọ quản lý"
                      : "Phòng đang thuê"}
                  </p>
                  <p className="font-medium">{selectedUser.room_number}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 text-gray-600 dark:text-gray-300">
                <CreditCard className="w-4 h-4 mt-0.5 text-gray-400" />
                <div>
                  <p className="text-[11px] font-semibold text-gray-400 uppercase">
                    Trạng thái thanh toán
                  </p>
                  <p
                    className={`font-bold ${selectedUser.thanh_toan === "yes" ? "text-emerald-600" : "text-rose-600"}`}
                  >
                    {selectedUser.thanh_toan === "yes"
                      ? "Đã thanh toán"
                      : "Chưa thanh toán"}
                  </p>
                </div>
              </div>

              {selectedUser.role === "TENANT" &&
                selectedUser.date_in !== "—" && (
                  <div className="flex items-start gap-3 text-gray-600 dark:text-gray-300">
                    <Calendar className="w-4 h-4 mt-0.5 text-gray-400" />
                    <div>
                      <p className="text-[11px] font-semibold text-gray-400 uppercase">
                        Ngày vào ở
                      </p>
                      <p className="font-medium">{selectedUser.date_in}</p>
                    </div>
                  </div>
                )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
