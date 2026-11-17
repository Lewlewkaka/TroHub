import React, { useEffect, useState } from "react";
import { Filter, Users, CheckCircle2, AlertCircle } from "lucide-react";
import api from "../util/api";
import UserInformation from "../ui/UserInfo";
import SearchBar from "../ui/SearchBar";
import AddButton from "../ui/Add_button";

const TABS = [
  { id: "all", label: "Tất cả" },
  { id: "pending", label: "Đang chờ duyệt" },
];

const mapUser = (item) => ({
  id: item.id,
  name: item.name,
  date_in: item.startDate
    ? new Date(item.startDate).toLocaleDateString("vi-VN")
    : "—",
  loaiphong: item.categoryName || item.houseName || null,
  thanh_toan: item.paymentStatus === "PAID" ? "yes" : "no",
  phone: item.phone,
  room_number: item.roomName || "Chưa xếp phòng",
  role: item.role,
  status: "active",
  avatar: item.avatar,
});

export default function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    const fetchTenants = async () => {
      setLoading(true);
      setError(null);
      try {
        const stored = JSON.parse(localStorage.getItem("trohub_user") || "null");
        const landlordId = stored?.id;

        if (!landlordId) {
          throw new Error("Không tìm thấy tài khoản đang đăng nhập");
        }

        const res = await api.get(`/api/user/get4landlord/${landlordId}`);
        const list = Array.isArray(res) ? res : res?.data || [];
        setUsers(list.map(mapUser));
      } catch (err) {
        setError(err?.message || "Không tải được danh sách người thuê");
      } finally {
        setLoading(false);
      }
    };

    fetchTenants();
  }, []);

  const filteredUsers = users.filter((user) => {
    const matchesTab =
      activeTab === "all" || user.status === "pending";

    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.phone && user.phone.includes(searchTerm)) ||
      (user.room_number && user.room_number.toLowerCase().includes(searchTerm.toLowerCase()));

    const isPaid = user.thanh_toan === "yes" || user.thanh_toan === true;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "paid" && isPaid) ||
      (statusFilter === "unpaid" && !isPaid);

    return matchesTab && matchesSearch && matchesStatus;
  });

  const totalPaid = users.filter((u) => u.thanh_toan === "yes" || u.thanh_toan === true).length;
  const totalUnpaid = users.length - totalPaid;
  const totalPending = users.filter((u) => u.status === "pending").length;

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Danh sách người thuê</h1>
            <span className="rounded-md bg-[#61afef]/10 px-2.5 py-0.5 text-xs font-semibold text-[#61afef] border border-[#61afef]/30">
              {users.length} người
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Quản lý thông tin cá nhân, phòng ở và tình trạng thanh toán của khách thuê
          </p>
        </div>

        <AddButton onClick={() => alert("Mở form thêm người thuê mới")}>
          Thêm người thuê
        </AddButton>
      </div>

      
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs text-gray-600 dark:text-gray-500 font-medium">Tổng người thuê</span>
              <h3 className="mt-1 text-base font-bold text-gray-900 dark:text-white">{users.length}</h3>
            </div>
            <Users className="h-5 w-5 shrink-0 text-neutral-600 dark:text-neutral-300" strokeWidth={1.6} />
          </div>
        </div>

        <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs text-gray-600 dark:text-gray-500 font-medium">Đã thanh toán</span>
              <h3 className="mt-1 text-base font-bold text-[#2f7d32] dark:text-[#98c379]">{totalPaid} người</h3>
            </div>
            <CheckCircle2 className="h-5 w-5 shrink-0 text-neutral-600 dark:text-neutral-300" strokeWidth={1.6} />
          </div>
        </div>

        <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs text-gray-600 dark:text-gray-500 font-medium">Chưa thanh toán</span>
              <h3 className="mt-1 text-base font-bold text-[#c0392b] dark:text-[#e06c75]">{totalUnpaid} người</h3>
            </div>
            <AlertCircle className="h-5 w-5 shrink-0 text-neutral-600 dark:text-neutral-300" strokeWidth={1.6} />
          </div>
        </div>
      </div>

      
      <div className="flex flex-col gap-3 rounded-md bg-white dark:bg-neutral-900 p-4 border border-gray-100 dark:border-neutral-800 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          
          <div className="inline-flex w-fit items-center gap-1 rounded-md bg-slate-100/80 p-1 dark:bg-neutral-800/60 border border-slate-200/60 dark:border-neutral-800">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-all duration-200 cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-white dark:bg-neutral-900 text-slate-900 dark:text-white shadow-sm ring-1 ring-black/5 dark:ring-white/10"
                    : "text-slate-600 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200"
                }`}
              >
                {tab.label}
                {tab.id === "pending" && totalPending > 0 && (
                  <span
                    className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      activeTab === tab.id
                        ? "bg-[#e5c07b]/10 text-[#e5c07b]"
                        : "bg-slate-200 text-slate-600 dark:bg-neutral-700 dark:text-neutral-300"
                    }`}
                  >
                    {totalPending}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <SearchBar
              className="relative w-full sm:w-72"
              placeholder="Tìm theo tên người thuê, số điện thoại, số phòng..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-600 dark:text-gray-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50/50 dark:bg-neutral-800 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 outline-none focus:border-[#61afef] focus:bg-white dark:focus:bg-neutral-900 transition cursor-pointer"
              >
                <option value="all">Tất cả thanh toán</option>
                <option value="paid">Đã thanh toán</option>
                <option value="unpaid">Chưa thanh toán</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      
      {loading ? (
        <div className="flex items-center justify-center rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 py-16 text-sm text-gray-600 dark:text-gray-400">
          Đang tải danh sách người thuê...
        </div>
      ) : error ? (
        <div className="rounded-md bg-white dark:bg-neutral-900 border border-[#e06c75]/30 p-8 text-center">
          <p className="text-sm font-semibold text-[#e06c75]">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-3 rounded-md bg-[#e06c75] px-4 py-2 text-xs font-semibold text-neutral-950 transition hover:bg-[#e06c75]/85"
          >
            Thử lại
          </button>
        </div>
      ) : filteredUsers.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredUsers.map((user) => (
            <UserInformation
              key={user.id}
              user={user}
              actionButton={
                <button
                  type="button"
                  onClick={() => alert(`Xem chi tiết khách thuê: ${user.name} (${user.room_number || `P.${user.id + 100}`})`)}
                  className="inline-block text-xs font-semibold text-slate-600 transition hover:scale-105 dark:text-[#61afef] cursor-pointer"
                >
                  Chi tiết ➔
                </button>
              }
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-12 text-center rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800">
          <Users className="w-12 h-12 text-gray-600 dark:text-gray-600 mb-3" />
          <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">Không tìm thấy người thuê nào</h3>
          <p className="text-xs text-gray-600 dark:text-gray-500 mt-1">Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái</p>
        </div>
      )}
    </div>
  );
}
