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
  waterType: "cubic",
  cutoffDate: 25,
  dueDate: 5,
};

const isElectricService = (service) =>
  service.unit === "kWh" ||
  (service.name || "").toLowerCase().includes("điện");

const isWaterService = (service) =>
  service.unit === "m3" ||
  (service.name || "").toLowerCase().includes("nước");

const buildUtilityRows = (houses, services) =>
  houses.map((house) => {
    const houseServices = services.filter(
      (service) => service.houseId === house.id,
    );
    const electricity = houseServices.find(isElectricService);
    const water = houseServices.find(isWaterService);

    return {
      houseId: house.id,
      houseName: house.name,
      electricityId: electricity?.id || "",
      electricityName: electricity?.name || "Điện",
      electricityUnit: electricity?.unit || "kWh",
      electricityMetered: electricity?.isMetered ?? true,
      electricityDefault: electricity?.isDefault ?? true,
      electricityPrice: electricity ? String(electricity.price) : "",
      waterId: water?.id || "",
      waterName: water?.name || "Nước",
      waterUnit: water?.unit || "m3",
      waterMetered: water?.isMetered ?? true,
      waterDefault: water?.isDefault ?? true,
      waterPrice: water ? String(water.price) : "",
    };
  });

const parsePrice = (value) => {
  if (value === "" || value === null || value === undefined) return null;
  const price = Number(value);
  if (!Number.isFinite(price) || price < 0) {
    throw new Error("Đơn giá phải là số không âm.");
  }
  return price;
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
  const [houses, setHouses] = useState([]);
  const [utilityRows, setUtilityRows] = useState([]);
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
          waterType: setting.waterType || "cubic",
          cutoffDate: setting.cutoffDate,
          dueDate: setting.dueDate,
        });
        setBankInfo((prev) => ({
          ...prev,
          qrTransferPrefix: setting.qrTransferPrefix || "TIEN TRO",
        }));
      } catch (error) {
        if (!cancelled) setNotice({ type: "error", text: error.message });
      }

      try {
        const [houseData, serviceData] = await Promise.all([
          api.get("/house/all"),
          api.get("/service"),
        ]);
        if (cancelled) return;
        const houseList = Array.isArray(houseData) ? houseData : [];
        const serviceList = Array.isArray(serviceData) ? serviceData : [];
        setHouses(houseList);
        setUtilityRows(buildUtilityRows(houseList, serviceList));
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
    setNotice(null);

    let changes;
    try {
      changes = utilityRows.flatMap((row) => {
        const list = [];

        const electricityPrice = parsePrice(row.electricityPrice);
        if (electricityPrice !== null) {
          list.push({
            id: row.electricityId,
            payload: {
              name: row.electricityName,
              unit: row.electricityUnit,
              price: electricityPrice,
              isMetered: row.electricityMetered,
              isDefault: row.electricityDefault,
              houseId: row.houseId,
            },
          });
        }

        const waterPrice = parsePrice(row.waterPrice);
        if (waterPrice !== null) {
          list.push({
            id: row.waterId,
            payload: {
              name: row.waterName,
              unit: row.waterUnit,
              price: waterPrice,
              isMetered: row.waterMetered,
              isDefault: row.waterDefault,
              houseId: row.houseId,
            },
          });
        }

        return list;
      });
    } catch (error) {
      setNotice({ type: "error", text: error.message });
      return;
    }

    setSaving(true);
    try {
      await api.put("/settings/me", {
        waterType: priceConfig.waterType,
        cutoffDate: Number(priceConfig.cutoffDate),
        dueDate: Number(priceConfig.dueDate),
      });

      await Promise.all(
        changes.map((change) =>
          change.id
            ? api.put(`/service/${change.id}`, change.payload)
            : api.post("/service", change.payload),
        ),
      );

      const serviceData = await api.get("/service");
      setUtilityRows(
        buildUtilityRows(houses, Array.isArray(serviceData) ? serviceData : []),
      );
      setNotice({
        type: "success",
        text: "Đã lưu đơn giá điện nước theo từng dãy trọ.",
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
            Cấu hình thông tin cơ sở, đơn giá điện nước theo dãy, tài khoản VietQR và tài khoản người thuê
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
          { id: "pricing", label: "Đơn giá theo dãy", icon: Zap },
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
              utilityRows={utilityRows}
              setUtilityRows={setUtilityRows}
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
