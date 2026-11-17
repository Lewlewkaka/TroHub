import React, { useState } from "react";
import { Building2, Zap, Landmark, ShieldCheck } from "lucide-react";
import Tabs from "../ui/Tabs";
import GeneralSettingsForm from "../ui/settings/GeneralSettingsForm";
import PricingSettingsForm from "../ui/settings/PricingSettingsForm";
import BankingSettingsForm from "../ui/settings/BankingSettingsForm";
import AccountsTable from "../ui/settings/AccountsTable";
import AddAccountModal from "../ui/settings/AddAccountModal";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("general");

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

  const [priceConfig, setPriceConfig] = useState({
    electricityPrice: 3500,
    waterPrice: 25000,
    waterType: "cubic",
    cutoffDate: 25,
    dueDate: 5,
    lateFeeDaily: 10000,
  });

  const [bankInfo, setBankInfo] = useState({
    bankId: "MB",
    bankName: "MBBank (Ngân hàng Quân Đội)",
    accountNo: "090123456789",
    accountName: "NGUYEN VAN QUAN LY",
    qrTransferPrefix: "TIEN TRO",
  });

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

  const qrPreviewUrl = `https://img.vietqr.io/image/${bankInfo.bankId}-${bankInfo.accountNo}-compact2.png?amount=100000&addInfo=DEMO&accountName=${encodeURIComponent(
    bankInfo.accountName
  )}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Cài đặt Hệ thống (Settings)</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Cấu hình thông tin cơ sở, đơn giá điện nước, tài khoản VietQR và phân quyền quản lý
          </p>
        </div>
      </div>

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

      {activeTab === "general" && (
        <GeneralSettingsForm
          generalInfo={generalInfo}
          setGeneralInfo={setGeneralInfo}
          onSubmit={handleSaveGeneral}
        />
      )}

      {activeTab === "pricing" && (
        <PricingSettingsForm
          priceConfig={priceConfig}
          setPriceConfig={setPriceConfig}
          onSubmit={handleSavePrices}
        />
      )}

      {activeTab === "banking" && (
        <BankingSettingsForm
          bankInfo={bankInfo}
          setBankInfo={setBankInfo}
          onSubmit={handleSaveBank}
          qrPreviewUrl={qrPreviewUrl}
        />
      )}

      {activeTab === "accounts" && (
        <>
          <AccountsTable
            accounts={accounts}
            onAdd={() => setIsAddAccountOpen(true)}
            onDeleteAccount={handleDeleteAccount}
          />

          <AddAccountModal
            isOpen={isAddAccountOpen}
            onClose={() => setIsAddAccountOpen(false)}
            form={newAccForm}
            setForm={setNewAccForm}
            onSubmit={handleAddAccount}
          />
        </>
      )}
    </div>
  );
}
