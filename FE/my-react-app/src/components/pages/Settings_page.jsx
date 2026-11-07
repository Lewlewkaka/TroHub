import React, { useState } from "react";
import {
  Building2,
  Zap,
  Landmark,
  ShieldCheck,
  Save,
  Trash2
} from "lucide-react";
import Tabs from "../ui/Tabs";
import Badge from "../ui/Badge";
import Modal from "../ui/Modal";
import AddButton from "../ui/Add_button";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("general");

  // Tab 1: Thông tin nhà trọ
  const [generalInfo, setGeneralInfo] = useState({
    systemName: "Hệ Thống Nhà Trọ TrọHub Cần Thơ",
    hostName: "Lâm Gia Huy",
    phone: "0912 345 678",
    email: "contact@trohub.vn",
    address: "Số 123 Đường 3/2, Phường Xuân Khánh, Quận Ninh Kiều, TP. Cần Thơ",
    curfewTime: "23:00",
    rules:
      "1. Giữ gìn vệ sinh chung, không xả rác bừa bãi.\n2. Khóa cửa cổng sau 23:00, không gây ồn ào ảnh hưởng phòng khác.\n3. Thanh toán tiền phòng đúng hạn từ ngày 1 đến ngày 5 hằng tháng.\n4. Đăng ký tạm trú đầy đủ với chủ nhà.",
  });

  // Tab 2: Đơn giá mặc định
  const [priceConfig, setPriceConfig] = useState({
    electricityPrice: 3500,
    waterPrice: 25000,
    waterType: "cubic",
    cutoffDate: 25,
    dueDate: 5,
    lateFeeDaily: 10000,
  });

  // Tab 3: Ngân hàng & VietQR
  const [bankInfo, setBankInfo] = useState({
    bankId: "MB",
    bankName: "MBBank (Ngân hàng Quân Đội)",
    accountNo: "090123456789",
    accountName: "NGUYEN VAN QUAN LY",
    qrTransferPrefix: "TIEN TRO",
  });

  // Tab 4: Tài khoản phân quyền
  const [accounts, setAccounts] = useState([
    { id: 1, name: "Quản trị viên chính", email: "admin@trohub.vn", role: "admin", roleName: "Admin (Toàn quyền)", branch: "Tất cả chi nhánh" },
    { id: 2, name: "Bảo vệ Ninh Kiều 1", email: "baove.nk1@trohub.vn", role: "manager", roleName: "Quản lý khu vực", branch: "Nhà trọ Ninh Kiều 1" },
    { id: 3, name: "Quản lý Nam Long", email: "quanly.namlong@trohub.vn", role: "manager", roleName: "Quản lý khu vực", branch: "Nhà trọ Nam Long" },
  ]);

  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false);
  const [newAccForm, setNewAccForm] = useState({
    name: "",
    email: "",
    role: "manager",
    branch: "Nhà trọ Ninh Kiều 1",
  });

  const handleSaveGeneral = (e) => {
    e.preventDefault();
    alert("Đã lưu thông tin chung thành công!");
  };

  const handleSavePrices = (e) => {
    e.preventDefault();
    alert("Đã lưu bảng đơn giá mặc định thành công!");
  };

  const handleSaveBank = (e) => {
    e.preventDefault();
    alert("Đã lưu cấu hình tài khoản ngân hàng & VietQR thành công!");
  };

  const handleAddAccount = (e) => {
    e.preventDefault();
    if (!newAccForm.name.trim() || !newAccForm.email.trim()) return;

    setAccounts([
      ...accounts,
      {
        id: Date.now(),
        name: newAccForm.name,
        email: newAccForm.email,
        role: newAccForm.role,
        roleName: newAccForm.role === "admin" ? "Admin (Toàn quyền)" : "Quản lý khu vực",
        branch: newAccForm.branch,
      },
    ]);
    setIsAddAccountOpen(false);
  };

  const handleDeleteAccount = (id) => {
    if (window.confirm("Bạn có chắc muốn xóa tài khoản này?")) {
      setAccounts(accounts.filter((a) => a.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. HEADER */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Cài đặt Hệ thống (Settings)</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Cấu hình thông tin cơ sở, đơn giá điện nước, tài khoản VietQR và phân quyền quản lý
          </p>
        </div>
      </div>

      {/* 2. TABS */}
      <Tabs
        tabs={[
          { id: "general", label: "Thông tin nhà trọ", icon: Building2 },
          { id: "pricing", label: "Đơn giá mặc định", icon: Zap },
          { id: "banking", label: "Ngân hàng & VietQR", icon: Landmark },
          { id: "accounts", label: "Phân quyền & Tài khoản", icon: ShieldCheck },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}   
      />

      {/* 3. TAB CONTENT */}
      {/* TAB 1: THÔNG TIN NHÀ TRỌ */}
      {activeTab === "general" && (
        <form onSubmit={handleSaveGeneral} className="rounded-3xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="border-b border-gray-100 dark:border-neutral-800 pb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Thông tin cơ sở & Nội quy</h3>
            <p className="text-xs text-gray-400">Các thông tin này sẽ hiển thị trên tiêu đề hóa đơn và hợp đồng</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Tên chuỗi nhà trọ / Khu trọ
              </label>
              <input
                type="text"
                value={generalInfo.systemName}
                onChange={(e) => setGeneralInfo({ ...generalInfo, systemName: e.target.value })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Họ tên chủ trọ / Đại diện pháp lý
              </label>
              <input
                type="text"
                value={generalInfo.hostName}
                onChange={(e) => setGeneralInfo({ ...generalInfo, hostName: e.target.value })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Số điện thoại Hotline
              </label>
              <input
                type="text"
                value={generalInfo.phone}
                onChange={(e) => setGeneralInfo({ ...generalInfo, phone: e.target.value })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Email liên hệ
              </label>
              <input
                type="email"
                value={generalInfo.email}
                onChange={(e) => setGeneralInfo({ ...generalInfo, email: e.target.value })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Giờ đóng cổng ban đêm
              </label>
              <input
                type="time"
                value={generalInfo.curfewTime}
                onChange={(e) => setGeneralInfo({ ...generalInfo, curfewTime: e.target.value })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Địa chỉ khu trọ chính
            </label>
            <input
              type="text"
              value={generalInfo.address}
              onChange={(e) => setGeneralInfo({ ...generalInfo, address: e.target.value })}
              className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Nội quy nhà trọ (in phía sau hợp đồng)
            </label>
            <textarea
              rows={4}
              value={generalInfo.rules}
              onChange={(e) => setGeneralInfo({ ...generalInfo, rules: e.target.value })}
              className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500 leading-relaxed font-mono text-xs"
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-neutral-800">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Lưu thay đổi
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: ĐƠN GIÁ MẶC ĐỊNH */}
      {activeTab === "pricing" && (
        <form onSubmit={handleSavePrices} className="rounded-3xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="border-b border-gray-100 dark:border-neutral-800 pb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Cấu hình Đơn giá Điện Nước & Chu kỳ thu</h3>
            <p className="text-xs text-gray-400">Đơn giá này sẽ được tự động điền khi tạo phòng mới hoặc chốt số hằng tháng</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Đơn giá Điện (VNĐ / kWh) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={priceConfig.electricityPrice}
                onChange={(e) => setPriceConfig({ ...priceConfig, electricityPrice: Number(e.target.value) })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm font-bold text-gray-900 dark:text-white outline-none focus:border-blue-500"
              />
              <span className="text-[11px] text-gray-400 mt-1 block">Khuyên dùng: 3.000 - 4.000 đ/kWh</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Đơn giá Nước (VNĐ) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={priceConfig.waterPrice}
                onChange={(e) => setPriceConfig({ ...priceConfig, waterPrice: Number(e.target.value) })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm font-bold text-gray-900 dark:text-white outline-none focus:border-blue-500"
              />
              <span className="text-[11px] text-gray-400 mt-1 block">Khuyên dùng: 20.000 - 30.000 đ/m³ (hoặc 50k-80k/người)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Ngày chốt số hàng tháng
              </label>
              <select
                value={priceConfig.cutoffDate}
                onChange={(e) => setPriceConfig({ ...priceConfig, cutoffDate: Number(e.target.value) })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
              >
                <option value="20">Ngày 20 hàng tháng</option>
                <option value="25">Ngày 25 hàng tháng (Mặc định)</option>
                <option value="28">Ngày 28 hàng tháng</option>
                <option value="30">Ngày cuối tháng</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Hạn chót đóng tiền trọ
              </label>
              <select
                value={priceConfig.dueDate}
                onChange={(e) => setPriceConfig({ ...priceConfig, dueDate: Number(e.target.value) })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
              >
                <option value="3">Ngày 3 tháng sau</option>
                <option value="5">Ngày 5 tháng sau (Mặc định)</option>
                <option value="10">Ngày 10 tháng sau</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Phí phạt trễ hạn (VNĐ/ngày)
              </label>
              <input
                type="number"
                value={priceConfig.lateFeeDaily}
                onChange={(e) => setPriceConfig({ ...priceConfig, lateFeeDaily: Number(e.target.value) })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-neutral-800">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Lưu bảng đơn giá
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: TÀI KHOẢN NGÂN HÀNG & VIETQR */}
      {activeTab === "banking" && (
        <form onSubmit={handleSaveBank} className="rounded-3xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="border-b border-gray-100 dark:border-neutral-800 pb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Tài khoản Ngân hàng nhận thanh toán (VietQR)</h3>
            <p className="text-xs text-gray-400">Hệ thống sẽ dùng số tài khoản này để tạo mã QR động trên từng hóa đơn thu tiền</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Ngân hàng thụ hưởng
              </label>
              <select
                value={bankInfo.bankId}
                onChange={(e) => setBankInfo({ ...bankInfo, bankId: e.target.value })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
              >
                <option value="MB">MBBank (Ngân hàng Quân Đội)</option>
                <option value="VCB">Vietcombank</option>
                <option value="TCB">Techcombank</option>
                <option value="ACB">ACB (Á Châu)</option>
                <option value="VPB">VPBank</option>
                <option value="TPB">TPBank</option>
                <option value="BIDV">BIDV</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Số tài khoản nhận tiền <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={bankInfo.accountNo}
                onChange={(e) => setBankInfo({ ...bankInfo, accountNo: e.target.value })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm font-mono font-bold text-blue-600 dark:text-blue-400 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Tên chủ tài khoản (In hoa không dấu) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={bankInfo.accountName}
                onChange={(e) => setBankInfo({ ...bankInfo, accountName: e.target.value.toUpperCase() })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm font-bold text-gray-900 dark:text-white outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Cú pháp nội dung chuyển khoản mẫu
            </label>
            <input
              type="text"
              value={bankInfo.qrTransferPrefix}
              onChange={(e) => setBankInfo({ ...bankInfo, qrTransferPrefix: e.target.value })}
              className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
            />
            <span className="text-[11px] text-gray-400 mt-1 block">
              Ví dụ: Nếu nhập <b>TIEN TRO</b> thì hóa đơn phòng P.101 tháng 8 sẽ có nội dung <b>TIEN TRO P.101 2026-08</b>
            </span>
          </div>

          {/* Preview VietQR */}
          <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-800 flex flex-col sm:flex-row items-center gap-4">
            <img
              src={`https://img.vietqr.io/image/${bankInfo.bankId}-${bankInfo.accountNo}-compact2.png?amount=100000&addInfo=DEMO&accountName=${encodeURIComponent(
                bankInfo.accountName
              )}`}
              alt="VietQR Sample Preview"
              className="w-28 h-28 object-contain rounded-xl bg-white p-1 border border-blue-200 shadow-sm"
            />
            <div className="text-xs text-blue-900 dark:text-blue-200 space-y-1">
              <span className="font-bold text-sm block">Xem trước mã VietQR tự động</span>
              <p>Mã QR trên hóa đơn sẽ tự động liên kết với App ngân hàng của khách thuê, tự điền đúng STK và số tiền thanh toán.</p>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-neutral-800">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Lưu thông tin ngân hàng
            </button>
          </div>
        </form>
      )}

      {/* TAB 4: PHÂN QUYỀN & TÀI KHOẢN */}
      {activeTab === "accounts" && (
        <div className="rounded-3xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 dark:border-neutral-800 pb-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Quản lý Phân quyền & Nhân sự</h3>
              <p className="text-xs text-gray-400">Thêm tài khoản quản lý chi nhánh hoặc nhân viên bảo vệ trông coi nhà trọ</p>
            </div>
            <AddButton onClick={() => setIsAddAccountOpen(true)}>
              Thêm tài khoản
            </AddButton>
          </div>

          {/* Bảng danh sách tài khoản */}
          <div className="rounded-2xl border border-gray-100 dark:border-neutral-800 overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-600 dark:text-gray-400">
              <thead>
                <tr className="border-b border-gray-100 dark:border-neutral-800 bg-gray-50/50 dark:bg-neutral-800/50 text-gray-400 font-semibold uppercase text-[11px]">
                  <th className="py-3 px-4">Họ tên</th>
                  <th className="py-3 px-3">Email đăng nhập</th>
                  <th className="py-3 px-3">Vai trò</th>
                  <th className="py-3 px-3">Chi nhánh phụ trách</th>
                  <th className="py-3 pr-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                {accounts.map((acc) => (
                  <tr key={acc.id} className="hover:bg-gray-50/70 dark:hover:bg-neutral-800/50">
                    <td className="py-3.5 px-4 font-bold text-gray-900 dark:text-white">
                      {acc.name}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-gray-600 dark:text-gray-400">
                      {acc.email}
                    </td>
                    <td className="py-3.5 px-3">
                      <Badge variant={acc.role === "admin" ? "purple" : "info"} size="xs">
                        {acc.roleName}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-3 font-medium text-gray-700 dark:text-gray-300">
                      {acc.branch}
                    </td>
                    <td className="py-3.5 pr-4 text-right">
                      {acc.role !== "admin" && (
                        <button
                          type="button"
                          onClick={() => handleDeleteAccount(acc.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-neutral-800 rounded-lg transition"
                          title="Xóa tài khoản"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Modal Thêm tài khoản */}
          <Modal
            isOpen={isAddAccountOpen}
            onClose={() => setIsAddAccountOpen(false)}
            title="Thêm Tài khoản Phân quyền Mới"
            maxWidth="max-w-md"
            footer={
              <>
                <button
                  type="button"
                  onClick={() => setIsAddAccountOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleAddAccount}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl"
                >
                  Tạo tài khoản
                </button>
              </>
            }
          >
            <form onSubmit={handleAddAccount} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Họ tên</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Nguyễn Văn Bảo Vệ"
                  value={newAccForm.name}
                  onChange={(e) => setNewAccForm({ ...newAccForm, name: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3 py-2 text-xs outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Email đăng nhập</label>
                <input
                  type="email"
                  required
                  placeholder="VD: baove@trohub.vn"
                  value={newAccForm.email}
                  onChange={(e) => setNewAccForm({ ...newAccForm, email: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3 py-2 text-xs outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Vai trò</label>
                <select
                  value={newAccForm.role}
                  onChange={(e) => setNewAccForm({ ...newAccForm, role: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3 py-2 text-xs outline-none focus:border-blue-500"
                >
                  <option value="manager">Quản lý khu vực</option>
                  <option value="guard">Bảo vệ / Nhân viên trực</option>
                  <option value="admin">Admin phụ</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Chi nhánh phụ trách</label>
                <select
                  value={newAccForm.branch}
                  onChange={(e) => setNewAccForm({ ...newAccForm, branch: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3 py-2 text-xs outline-none focus:border-blue-500"
                >
                  <option value="Nhà trọ Ninh Kiều 1">Nhà trọ Ninh Kiều 1</option>
                  <option value="Nhà trọ Ninh Kiều 2">Nhà trọ Ninh Kiều 2</option>
                  <option value="Nhà trọ Nam Long">Nhà trọ Nam Long</option>
                  <option value="Tất cả chi nhánh">Tất cả chi nhánh</option>
                </select>
              </div>
            </form>
          </Modal>
        </div>
      )}
    </div>
  );
}
