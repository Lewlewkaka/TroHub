import React, { useState, useEffect } from "react";
import { Building2, Landmark, ShieldCheck, Save, Trash2 } from "lucide-react";
import Tabs from "../ui/Tabs";
import Badge from "../ui/Badge";
import Modal from "../ui/Modal";
import AddButton from "../ui/Add_button";

const getToken = () => {
  const u = localStorage.getItem("trohub_user");
  return u ? JSON.parse(u)?.access_token : null;
};

const API = "http://localhost:8000";

export default function SettingsSystem() {
  const [activeTab, setActiveTab] = useState("general");
  const [loading, setLoading] = useState(true);

  const [generalInfo, setGeneralInfo] = useState({
    systemName: "",
    companyName: "",
    hotline: "",
    email: "",
    address: "",
    website: "",
    fanpage: "",
  });

  const [bankInfo, setBankInfo] = useState({
    bankName: "Vietcombank",
    accountNumber: "",
    accountName: "",
    branch: "",
    qrCodeUrl: "",
    isActive: true,
  });

  const [accounts, setAccounts] = useState([
    {
      id: 1,
      name: "Nguyễn Quản Trị",
      email: "admin@trohub.vn",
      role: "admin",
      roleName: "Admin",
      scope: "Toàn hệ thống",
    },
    {
      id: 2,
      name: "Lê Thị Hỗ Trợ",
      email: "support@trohub.vn",
      role: "staff",
      roleName: "Nhân viên hỗ trợ",
      scope: "Xử lý ticket",
    },
  ]);
  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false);
  const [newAccForm, setNewAccForm] = useState({
    name: "",
    email: "",
    role: "staff",
    scope: "Xử lý ticket",
  });

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    const safeFetch = (url) =>
      fetch(url, { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => {
          if (r.status === 404 || r.status === 401) return null;
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.json();
        })
        .catch((err) => {
          console.warn("Fetch error:", err);
          return null;
        });

    Promise.all([
      safeFetch(`${API}/admin/config/system`),
      safeFetch(`${API}/config/payment-account`),
    ])
      .then(([systemData, bankData]) => {
        if (systemData) {
          setGeneralInfo({
            systemName: systemData.systemName || "",
            companyName: systemData.companyName || "",
            hotline: systemData.hotline || "",
            email: systemData.email || "",
            address: systemData.address || "",
            website: systemData.website || "",
            fanpage: systemData.fanpage || "",
          });
        }
        if (bankData) {
          setBankInfo({
            bankName: bankData.bankName || "Vietcombank",
            accountNumber: bankData.accountNumber || "",
            accountName: bankData.accountName || "",
            branch: bankData.branch || "",
            qrCodeUrl: bankData.qrCodeUrl || "",
            isActive: bankData.isActive ?? true,
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSaveGeneral = async (e) => {
    e.preventDefault();
    const token = getToken();
    try {
      const res = await fetch(`${API}/admin/config/system`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(generalInfo),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
      const updated = await res.json();
      setGeneralInfo({
        systemName: updated.systemName || "",
        companyName: updated.companyName || "",
        hotline: updated.hotline || "",
        email: updated.email || "",
        address: updated.address || "",
        website: updated.website || "",
        fanpage: updated.fanpage || "",
      });
      alert("Đã lưu thông tin nền tảng!");
    } catch (err) {
      console.error(err);
      alert("Lỗi khi lưu! Xem Console.");
    }
  };

  const handleSaveBank = async (e) => {
    e.preventDefault();
    const token = getToken();
    try {
      const res = await fetch(`${API}/config/payment-account`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(bankInfo),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
      const updated = await res.json();
      setBankInfo({
        bankName: updated.bankName || "Vietcombank",
        accountNumber: updated.accountNumber || "",
        accountName: updated.accountName || "",
        branch: updated.branch || "",
        qrCodeUrl: updated.qrCodeUrl || "",
        isActive: updated.isActive ?? true,
      });
      alert("Đã lưu thông tin ngân hàng!");
    } catch (err) {
      console.error(err);
      alert("Lỗi khi lưu! Xem Console.");
    }
  };

  const handleAddAccount = (e) => {
    e.preventDefault();
    if (!newAccForm.name.trim() || !newAccForm.email.trim()) return;
    setAccounts([
      ...accounts,
      {
        id: Date.now(),
        ...newAccForm,
        roleName: newAccForm.role === "admin" ? "Admin" : "Nhân viên",
      },
    ]);
    setIsAddAccountOpen(false);
  };

  const handleDeleteAccount = (id) => {
    if (window.confirm("Xóa tài khoản này?"))
      setAccounts(accounts.filter((a) => a.id !== id));
  };

  if (loading) {
    return (
      <div className="flex justify-center p-12 text-sm text-gray-400">
        Đang tải cấu hình...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Cài đặt Hệ thống
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Cấu hình thông tin nền tảng, tài khoản nhận thanh toán và phân quyền
          quản trị
        </p>
      </div>

      <Tabs
        tabs={[
          { id: "general", label: "Thông tin nền tảng", icon: Building2 },
          { id: "banking", label: "Tài khoản nhận tiền", icon: Landmark },
          { id: "accounts", label: "Phân quyền quản trị", icon: ShieldCheck },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {/* ── TAB 1: PLATFORM ── */}
      {activeTab === "general" && (
        <form
          onSubmit={handleSaveGeneral}
          className="rounded-3xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="border-b border-gray-100 dark:border-neutral-800 pb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Thông tin nền tảng TroHub
            </h3>
            <p className="text-xs text-gray-400">
              Các thông tin này hiển thị cho landlord và tenant khi truy cập hệ
              thống
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Tên hệ thống
              </label>
              <input
                type="text"
                value={generalInfo.systemName}
                onChange={(e) =>
                  setGeneralInfo({ ...generalInfo, systemName: e.target.value })
                }
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              {/* Label hiển thị "Tên pháp lý" nhưng field thật là companyName */}
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Tên pháp lý công ty
              </label>
              <input
                type="text"
                value={generalInfo.companyName}
                onChange={(e) =>
                  setGeneralInfo({
                    ...generalInfo,
                    companyName: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Hotline hỗ trợ
              </label>
              <input
                type="text"
                value={generalInfo.hotline}
                onChange={(e) =>
                  setGeneralInfo({ ...generalInfo, hotline: e.target.value })
                }
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Email hỗ trợ
              </label>
              <input
                type="email"
                value={generalInfo.email}
                onChange={(e) =>
                  setGeneralInfo({ ...generalInfo, email: e.target.value })
                }
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Website
              </label>
              <input
                type="url"
                value={generalInfo.website}
                onChange={(e) =>
                  setGeneralInfo({ ...generalInfo, website: e.target.value })
                }
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Địa chỉ công ty
            </label>
            <input
              type="text"
              value={generalInfo.address}
              onChange={(e) =>
                setGeneralInfo({ ...generalInfo, address: e.target.value })
              }
              className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Facebook Fanpage
            </label>
            <input
              type="url"
              value={generalInfo.fanpage}
              onChange={(e) =>
                setGeneralInfo({ ...generalInfo, fanpage: e.target.value })
              }
              className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-neutral-800">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-neutral-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700 transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Lưu thay đổi
            </button>
          </div>
        </form>
      )}

      {/* ── TAB 2: BANKING ── */}
      {activeTab === "banking" && (
        <form
          onSubmit={handleSaveBank}
          className="rounded-3xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="border-b border-gray-100 dark:border-neutral-800 pb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Tài khoản nhận tiền mua gói (VietQR)
            </h3>
            <p className="text-xs text-gray-400">
              Landlord chuyển vào STK này khi mua gói. Hệ thống sinh VietQR tự
              động.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Ngân hàng thụ hưởng
              </label>
              <select
                value={bankInfo.bankName}
                onChange={(e) =>
                  setBankInfo({ ...bankInfo, bankName: e.target.value })
                }
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm"
              >
                {[
                  "Vietcombank",
                  "MBBank",
                  "Techcombank",
                  "ACB",
                  "VPBank",
                  "TPBank",
                  "BIDV",
                ].map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Số tài khoản <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={bankInfo.accountNumber}
                onChange={(e) =>
                  setBankInfo({ ...bankInfo, accountNumber: e.target.value })
                }
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm font-mono font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Tên chủ TK <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={bankInfo.accountName}
                onChange={(e) =>
                  setBankInfo({
                    ...bankInfo,
                    accountName: e.target.value.toUpperCase(),
                  })
                }
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm font-bold"
              />
            </div>
          </div>

          {bankInfo.accountNumber && bankInfo.accountName && (
            <div className="p-4 rounded-2xl bg-neutral-100/70 dark:bg-neutral-900/40 border border-neutral-300 dark:border-neutral-800 flex flex-col sm:flex-row items-center gap-4">
              <img
                src={`https://img.vietqr.io/image/${bankInfo.bankName}-${bankInfo.accountNumber}-compact2.png?amount=299000&accountName=${encodeURIComponent(bankInfo.accountName)}`}
                alt="VietQR Preview"
                className="w-28 h-28 object-contain rounded-xl bg-white p-1 border border-neutral-300"
              />
              <div className="text-xs text-neutral-900 dark:text-neutral-100 space-y-1">
                <span className="font-bold text-sm block">
                  Xem trước VietQR
                </span>
                <p>QR tự render khi landlord mua gói.</p>
              </div>
            </div>
          )}

          <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-neutral-800">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-neutral-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700 transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Lưu thông tin nhận tiền
            </button>
          </div>
        </form>
      )}

      {/* ── TAB 3: ACCOUNTS (mock) ── */}
      {activeTab === "accounts" && (
        <div className="rounded-3xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 dark:border-neutral-800 pb-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Phân quyền quản trị
              </h3>
              <p className="text-xs text-gray-400">
                Quản lý tài khoản admin và nhân viên
              </p>
            </div>
            <AddButton onClick={() => setIsAddAccountOpen(true)}>
              Thêm tài khoản
            </AddButton>
          </div>

          <div className="rounded-2xl border border-gray-100 dark:border-neutral-800 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 dark:border-neutral-800 bg-gray-50/50 dark:bg-neutral-800/50">
                  <th className="py-3 px-4">Họ tên</th>
                  <th className="py-3 px-3">Email</th>
                  <th className="py-3 px-3">Vai trò</th>
                  <th className="py-3 px-3">Phạm vi</th>
                  <th className="py-3 pr-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-neutral-800">
                {accounts.map((acc) => (
                  <tr key={acc.id}>
                    <td className="py-3.5 px-4 font-bold">{acc.name}</td>
                    <td className="py-3.5 px-3 font-mono">{acc.email}</td>
                    <td className="py-3.5 px-3">
                      <Badge
                        variant={acc.role === "admin" ? "purple" : "info"}
                        size="xs"
                      >
                        {acc.roleName}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-3">{acc.scope}</td>
                    <td className="py-3.5 pr-4 text-right">
                      {acc.role !== "admin" && (
                        <button
                          onClick={() => handleDeleteAccount(acc.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600"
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

          <Modal
            isOpen={isAddAccountOpen}
            onClose={() => setIsAddAccountOpen(false)}
            title="Thêm Tài khoản"
            maxWidth="max-w-md"
            footer={
              <>
                <button
                  onClick={() => setIsAddAccountOpen(false)}
                  className="px-4 py-2 text-xs font-semibold"
                >
                  Hủy
                </button>
                <button
                  onClick={handleAddAccount}
                  className="px-4 py-2 text-xs font-semibold text-white bg-neutral-900 rounded-xl"
                >
                  Tạo
                </button>
              </>
            }
          >
            <form onSubmit={handleAddAccount} className="space-y-4">
              <input
                type="text"
                required
                placeholder="Họ tên"
                value={newAccForm.name}
                onChange={(e) =>
                  setNewAccForm({ ...newAccForm, name: e.target.value })
                }
                className="w-full rounded-xl border px-3 py-2 text-xs"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={newAccForm.email}
                onChange={(e) =>
                  setNewAccForm({ ...newAccForm, email: e.target.value })
                }
                className="w-full rounded-xl border px-3 py-2 text-xs"
              />
            </form>
          </Modal>
        </div>
      )}
    </div>
  );
}
