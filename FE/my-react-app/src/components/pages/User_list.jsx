import React, { useState } from "react";
import { Filter, Users, CheckCircle2, AlertCircle } from "lucide-react";
import UserInformation from "../ui/UserInfo";
import SearchBar from "../ui/SearchBar";
import AddButton from "../ui/Add_button";

const MOCK_DATA = [
  { id: 1, name: "Nguyễn Văn Mười", tuoi: "36", date_in: "23/04/2026", loaiphong: 2, thanh_toan: "yes", phone: "0912 345 678", room_number: "P.101", role: "TENANT", status: "active" },
  { id: 2, name: "Nguyễn Kiều Anh", tuoi: "26", date_in: "04/04/2024", loaiphong: 2, thanh_toan: "yes", phone: "0987 654 321", room_number: "P.102", role: "TENANT", status: "active" },
  { id: 3, name: "Nguyễn Văn Anh Ba", tuoi: "56", date_in: "15/03/2024", loaiphong: 4, thanh_toan: "no", phone: "0933 221 144", room_number: "P.103", role: "TENANT", status: "active" },
  { id: 4, name: "Lâm Văn Hùng", tuoi: "46", date_in: "16/04/2026", loaiphong: 4, thanh_toan: "yes", phone: "0977 889 900", room_number: "P.201", role: "TENANT", status: "active" },
  { id: 5, name: "Nguyễn Văn Hợi", tuoi: "60", date_in: "23/01/2023", loaiphong: 2, thanh_toan: "no", phone: "0908 112 233", room_number: "P.202", role: "TENANT", status: "active" },
  { id: 6, name: "Lê Minh Trí", tuoi: "26", date_in: "01/04/2024", loaiphong: 3, thanh_toan: "yes", phone: "0945 678 123", room_number: "P.203", role: "TENANT", status: "active" },
  { id: 7, name: "Phạm Thu Hằng", tuoi: "28", date_in: "21/04/2021", loaiphong: 4, thanh_toan: "no", phone: "0966 554 433", room_number: "P.301", role: "TENANT", status: "active" },
  { id: 8, name: "Võ Hoàng Yến", tuoi: "19", date_in: "13/06/2024", loaiphong: 2, thanh_toan: "yes", phone: "0911 223 344", room_number: "P.302", role: "TENANT", status: "active" },
  { id: 9, name: "Lâm Gia Huy", tuoi: "21", date_in: "27/11/2023", loaiphong: 3, thanh_toan: "yes", phone: "0938 998 877", room_number: "P.303", role: "TENANT", status: "active" },
  { id: 10, name: "Trần Hà Linh", tuoi: "25", date_in: "24/06/2025", loaiphong: 2, thanh_toan: "yes", phone: "0971 123 456", room_number: "P.401", role: "TENANT", status: "active" },
  { id: 11, name: "Đoàn Hải My", tuoi: "24", date_in: "24/11/2026", loaiphong: 2, thanh_toan: "yes", phone: "0988 776 655", room_number: "P.402", role: "TENANT", status: "active" },
  // Hồ sơ đăng ký thuê đang chờ duyệt
  { id: 12, name: "Bùi Thanh Tùng", tuoi: "22", date_in: "05/11/2026", loaiphong: 2, thanh_toan: "no", phone: "0901 234 567", room_number: "Chưa xếp phòng", role: "TENANT", status: "pending" },
  { id: 13, name: "Ngô Thị Mai", tuoi: "20", date_in: "06/11/2026", loaiphong: 1, thanh_toan: "no", phone: "0932 456 789", room_number: "Chưa xếp phòng", role: "TENANT", status: "pending" },
];

const TABS = [
  { id: "all", label: "Tất cả" },
  { id: "pending", label: "Đang chờ duyệt" },
];

export default function UserList() {
  const [users] = useState(MOCK_DATA);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("all");

  // Lọc danh sách theo tab, từ khóa và trạng thái thanh toán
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
      {/* KHỐI 1: HEADER & NÚT THÊM KHÁCH THUÊ */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Danh sách người thuê</h1>
            <span className="rounded-lg bg-blue-50 dark:bg-blue-950/50 px-2.5 py-0.5 text-xs font-semibold text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-800">
              {users.length} người
            </span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Quản lý thông tin cá nhân, phòng ở và tình trạng thanh toán của khách thuê
          </p>
        </div>

        <AddButton onClick={() => alert("Mở form thêm người thuê mới")}>
          Thêm người thuê
        </AddButton>
      </div>

      {/* KHỐI MINI STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Tổng người thuê</span>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">{users.length}</h3>
          </div>
        </div>

        <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Đã thanh toán</span>
            <h3 className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{totalPaid} người</h3>
          </div>
        </div>

        <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Chưa thanh toán</span>
            <h3 className="text-lg font-bold text-red-600 dark:text-red-400">{totalUnpaid} người</h3>
          </div>
        </div>
      </div>

      {/* KHỐI 2: THANH LỌC & TÌM KIẾM */}
      <div className="flex flex-col gap-3 rounded-2xl bg-white dark:bg-gray-900 p-4 border border-gray-100 dark:border-gray-800 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Tab điều hướng */}
          <div className="inline-flex w-fit items-center gap-1 rounded-xl bg-slate-100/80 p-1 dark:bg-neutral-800/60 border border-slate-200/60 dark:border-neutral-800">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-200 cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-white dark:bg-neutral-900 text-slate-900 dark:text-white shadow-sm ring-1 ring-black/5 dark:ring-white/10"
                    : "text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-200"
                }`}
              >
                {tab.label}
                {tab.id === "pending" && totalPending > 0 && (
                  <span
                    className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      activeTab === tab.id
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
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
              <Filter className="w-4 h-4 text-gray-400 dark:text-gray-500" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-gray-900 transition cursor-pointer"
              >
                <option value="all">Tất cả thanh toán</option>
                <option value="paid">Đã thanh toán</option>
                <option value="unpaid">Chưa thanh toán</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* KHỐI 3: DANH SÁCH USER CARD */}
      {filteredUsers.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredUsers.map((user) => (
            <UserInformation
              key={user.id}
              user={user}
              actionButton={
                <button
                  type="button"
                  onClick={() => alert(`Xem chi tiết khách thuê: ${user.name} (${user.room_number || `P.${user.id + 100}`})`)}
                  className="text-xs font-semibold text-slate-600 dark:text-blue-400 hover:text-teal-600 dark:hover:text-blue-300 transition cursor-pointer"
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
          <h3 className="text-base font-bold text-gray-800 dark:text-gray-200">Không tìm thấy người thuê nào</h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái</p>
        </div>
      )}
    </div>
  );
}
