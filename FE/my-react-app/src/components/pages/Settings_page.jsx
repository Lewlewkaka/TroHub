import React, { useEffect, useState } from "react";
import { Building2, Zap, Landmark, ShieldCheck, CircleAlert, CircleCheck } from "lucide-react";
import Tabs from "../ui/Tabs";
import GeneralSettingsForm from "../ui/settings/GeneralSettingsForm";
import PricingSettingsForm from "../ui/settings/PricingSettingsForm";
import BankingSettingsForm from "../ui/settings/BankingSettingsForm";
import AccountsTable from "../ui/settings/AccountsTable";
import { getBankCode } from "../util/bankQr";
import api from "../util/api";
import { getCurrentUser } from "../util/currentUser";

const EMPTY_GENERAL = {
  systemName: "",
  hostName: "",
  phone: "",
  email: "",
  address: "",
  curfewTime: "23:00",
  rules: "",
};

const DEFAULT_PRICE = {
  electricityPrice: 3500,
  waterPrice: 25000,
  waterType: "cubic",
  cutoffDate: 25,
  dueDate: 5,
  lateFeeDaily: 10000,
};

const EMPTY_BANK = {
  bankName: "MBBank",
  accountNumber: "",
  accountName: "",
  qrTransferPrefix: "TIEN TRO",
};

export default function SettingsPage() {
  const currentUser = getCurrentUser();
  const canLock = currentUser?.role === "SUPER_ADMIN";
  const [activeTab, setActiveTab] = useState("general");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  const [generalInfo, setGeneralInfo] = useState(EMPTY_GENERAL);
  const [priceConfig, setPriceConfig] = useState(DEFAULT_PRICE);
  const [bankInfo, setBankInfo] = useState(EMPTY_BANK);
  const [accounts, setAccounts] = useState([]);

  useEffect(() => {
    let cancelled = false;

    const loadSettings = async () => {
      try {
        const setting = await api.get("/settings/me");
        if (cancelled) return;

        setGeneralInfo({
          systemName: setting.systemName || "",
          hostName: setting.hostName || "",
          phone: setting.hotline || "",
          email: setting.email || "",
          address: setting.address || "",
          curfewTime: setting.curfewTime || "23:00",
          rules: setting.rules || "",
        });
        setPriceConfig({
          electricityPrice: Number(setting.electricityPrice),
          waterPrice: Number(setting.waterPrice),
          waterType: setting.waterType || "cubic",
          cutoffDate: setting.cutoffDate,
          dueDate: setting.dueDate,
          lateFeeDaily: Number(setting.lateFeeDaily),
        });
        setBankInfo((prev) => ({
          ...prev,
          qrTransferPrefix: setting.qrTransferPrefix || "TIEN TRO",
        }));
      } catch (error) {
        if (!cancelled) setNotice({ type: "error", text: error.message });
      }

      try {
        const bank = await api.get("/config/payment-account");
        if (cancelled || !bank) return;
        setBankInfo((prev) => ({
          ...prev,
          bankName: bank.bankName || prev.bankName,
          accountNumber: bank.accountNumber || "",
          accountName: bank.accountName || "",
        }));
      } catch {
        /* chưa cấu hình tài khoản ngân hàng */
      }

      try {
        const tenantAccounts = await api.get("/api/user/tenant-accounts");
        if (!cancelled) setAccounts(Array.isArray(tenantAccounts) ? tenantAccounts : []);
      } catch (error) {
        if (!cancelled) setNotice({ type: "error", text: error.message });
      }

      if (!cancelled) setLoading(false);
    };

    loadSettings();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSaveGeneral = async (event) => {
    event.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      await api.put("/settings/me", {
        systemName: generalInfo.systemName,
        hostName: generalInfo.hostName,
        hotline: generalInfo.phone,
        email: generalInfo.email,
        address: generalInfo.address,
        curfewTime: generalInfo.curfewTime,
        rules: generalInfo.rules,
      });
      setNotice({ type: "success", text: "Đã lưu thông tin nhà trọ." });
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleSavePrices = async (event) => {
    event.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      await api.put("/settings/me", {
        electricityPrice: Number(priceConfig.electricityPrice),
        waterPrice: Number(priceConfig.waterPrice),
        waterType: priceConfig.waterType,
        cutoffDate: Number(priceConfig.cutoffDate),
        dueDate: Number(priceConfig.dueDate),
        lateFeeDaily: Number(priceConfig.lateFeeDaily),
      });
      setNotice({
        type: "success",
        text: "Đã lưu đơn giá. Giá mới áp dụng cho tất cả nhà trọ của bạn.",
      });
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBank = async (event) => {
    event.preventDefault();
    if (!bankInfo.accountNumber.trim() || !bankInfo.accountName.trim()) {
      setNotice({ type: "error", text: "Vui lòng nhập số tài khoản và tên chủ tài khoản." });
      return;
    }

    setSaving(true);
    setNotice(null);
    try {
      await api.put("/config/payment-account", {
        bankName: bankInfo.bankName,
        accountNumber: bankInfo.accountNumber,
        accountName: bankInfo.accountName,
        isActive: true,
      });
      await api.put("/settings/me", {
        qrTransferPrefix: bankInfo.qrTransferPrefix,
      });
      setNotice({ type: "success", text: "Đã lưu tài khoản ngân hàng & VietQR." });
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAccount = async (account) => {
    const nextStatus = account.status === "ACTIVE" ? "BANNED" : "ACTIVE";
    const action = nextStatus === "BANNED" ? "khoá" : "mở khoá";
    if (!window.confirm(`Bạn chắc muốn ${action} tài khoản ${account.name}?`)) {
      return;
    }

    setNotice(null);
    try {
      await api.patch(`/api/user/tenant-accounts/${account.id}/status`, {
        status: nextStatus,
      });
      setAccounts((prev) =>
        prev.map((item) =>
          item.id === account.id ? { ...item, status: nextStatus } : item,
        ),
      );
      setNotice({
        type: "success",
        text: `Đã ${action} tài khoản ${account.name}.`,
      });
    } catch (error) {
      setNotice({ type: "error", text: error.message });
    }
  };

  const qrPreviewUrl = `https://img.vietqr.io/image/${getBankCode(
    bankInfo.bankName,
  )}-${bankInfo.accountNumber || "0000000000"}-compact2.png?amount=100000&addInfo=${encodeURIComponent(
    `${bankInfo.qrTransferPrefix || "TIEN TRO"} DEMO`,
  )}&accountName=${encodeURIComponent(bankInfo.accountName || "DEMO")}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Cài đặt Hệ thống (Settings)
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Cấu hình thông tin cơ sở, đơn giá điện nước, tài khoản VietQR và tài khoản người thuê
          </p>
        </div>
      </div>

      {notice && (
        <div
          className={`flex items-start gap-2 rounded-md border p-3 text-xs ${
            notice.type === "success"
              ? "border-[#98c379]/30 bg-[#98c379]/10 text-[#2f7d32] dark:text-[#98c379]"
              : "border-[#e06c75]/30 bg-[#e06c75]/10 text-[#e06c75]"
          }`}
        >
          {notice.type === "success" ? (
            <CircleCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          ) : (
            <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      <Tabs
        tabs={[
          { id: "general", label: "Thông tin nhà trọ", icon: Building2 },
          { id: "pricing", label: "Đơn giá mặc định", icon: Zap },
          { id: "banking", label: "Ngân hàng & VietQR", icon: Landmark },
          { id: "accounts", label: "Tài khoản người thuê", icon: ShieldCheck },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {loading ? (
        <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 p-10 text-center text-sm text-gray-600 dark:text-gray-400">
          Đang tải cấu hình...
        </div>
      ) : (
        <>
          {activeTab === "general" && (
            <GeneralSettingsForm
              generalInfo={generalInfo}
              setGeneralInfo={setGeneralInfo}
              onSubmit={handleSaveGeneral}
              saving={saving}
            />
          )}

          {activeTab === "pricing" && (
            <PricingSettingsForm
              priceConfig={priceConfig}
              setPriceConfig={setPriceConfig}
              onSubmit={handleSavePrices}
              saving={saving}
            />
          )}

          {activeTab === "banking" && (
            <BankingSettingsForm
              bankInfo={bankInfo}
              setBankInfo={setBankInfo}
              onSubmit={handleSaveBank}
              qrPreviewUrl={qrPreviewUrl}
              saving={saving}
            />
          )}

          {activeTab === "accounts" && (
            <AccountsTable
              accounts={accounts}
              canLock={canLock}
              onToggleStatus={handleToggleAccount}
            />
          )}
        </>
      )}
    </div>
  );
}
