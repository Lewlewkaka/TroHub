import React, { useState, useEffect } from "react";
import { Building2, Landmark, ShieldCheck, Save, Trash2 } from "lucide-react";
import Tabs from "../ui/Tabs";
import Badge from "../ui/Badge";
import Modal from "../ui/Modal";
import AddButton from "../ui/Add_button";

const getStoredUser = () => {
  const u = localStorage.getItem("trohub_user");
  return u ? JSON.parse(u) : null;
};

const getToken = () => getStoredUser()?.access_token ?? null;
const getCurrentUserId = () => getStoredUser()?.user?.id ?? null;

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

  const [accounts, setAccounts] = useState([]);
  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false);
  const [savingAccount, setSavingAccount] = useState(false);
  const [accountError, setAccountError] = useState("");
  const [newAccForm, setNewAccForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const currentUserId = getCurrentUserId();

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
      safeFetch(`${API}/admin/user/admins`),
    ])
      .then(([systemData, bankData, adminList]) => {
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
        if (Array.isArray(adminList)) {
          setAccounts(adminList);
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

  const handleAddAccount = async (e) => {
    e?.preventDefault?.();
    setAccountError("");

    const name = newAccForm.name.trim();
    const email = newAccForm.email.trim();
    const password = newAccForm.password;

    if (!name || !email) {
      setAccountError("Vui lòng nhập đầy đủ họ tên và email.");
      return;
    }
    if (!password || password.length < 6) {
      setAccountError("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }

    const token = getToken();
    setSavingAccount(true);
    try {
      const res = await fetch(`${API}/admin/user/admins`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          typeof data?.detail === "string"
            ? data.detail
            : "Không thể tạo tài khoản admin.";
        setAccountError(msg);
        return;
      }
      setAccounts((prev) => [...prev, data]);
      setNewAccForm({ name: "", email: "", password: "" });
      setIsAddAccountOpen(false);
    } catch (err) {
      console.error(err);
      setAccountError("Lỗi kết nối server. Vui lòng thử lại.");
    } finally {
      setSavingAccount(false);
    }
  };

  const handleDeleteAccount = async (id) => {
    if (!window.confirm("Xóa tài khoản admin này?")) return;
    const token = getToken();
    try {
      const res = await fetch(`${API}/admin/user/admins/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(
          typeof data?.detail === "string"
            ? data.detail
            : "Không thể xóa tài khoản admin."
        );
        return;
      }
      setAccounts((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      console.error(err);
      alert("Lỗi khi xóa tài khoản admin!");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-12 text-sm text-gray-600 dark:text-gray-400">
        Đang tải cấu hình...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Cài đặt Hệ thống
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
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

      
      {activeTab === "general" && (
        <form
          onSubmit={handleSaveGeneral}
          className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="border-b border-gray-100 dark:border-neutral-800 pb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Thông tin nền tảng TroHub
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400">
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
                className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              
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
                className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm"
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
                className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm"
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
                className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm"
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
                className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm"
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
              className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm"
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
              className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-neutral-800">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-md bg-neutral-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700 transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Lưu thay đổi
            </button>
          </div>
        </form>
      )}

      
      {activeTab === "banking" && (
        <form
          onSubmit={handleSaveBank}
          className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="border-b border-gray-100 dark:border-neutral-800 pb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Tài khoản nhận tiền mua gói (VietQR)
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400">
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
                className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm"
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
                Số tài khoản <span className="text-[#e06c75]">*</span>
              </label>
              <input
                type="text"
                required
                value={bankInfo.accountNumber}
                onChange={(e) =>
                  setBankInfo({ ...bankInfo, accountNumber: e.target.value })
                }
                className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm font-mono font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Tên chủ TK <span className="text-[#e06c75]">*</span>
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
                className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm font-bold"
              />
            </div>
          </div>

          {bankInfo.accountNumber && bankInfo.accountName && (
            <div className="p-4 rounded-md bg-neutral-100/70 dark:bg-neutral-900/40 border border-neutral-300 dark:border-neutral-800 flex flex-col sm:flex-row items-center gap-4">
              <img
                src={`https://img.vietqr.io/image/${bankInfo.bankName}-${bankInfo.accountNumber}-compact2.png?amount=299000&accountName=${encodeURIComponent(bankInfo.accountName)}`}
                alt="VietQR Preview"
                className="w-28 h-28 object-contain rounded-md bg-white p-1 border border-neutral-300"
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
              className="inline-flex items-center gap-2 rounded-md bg-neutral-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700 transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Lưu thông tin nhận tiền
            </button>
          </div>
        </form>
      )}

      {activeTab === "accounts" && (
        <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 dark:border-neutral-800 pb-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Phân quyền quản trị
              </h3>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Quản lý tài khoản quản trị viên (SUPER_ADMIN) trong hệ thống
              </p>
            </div>
            <AddButton
              onClick={() => {
                setAccountError("");
                setNewAccForm({ name: "", email: "", password: "" });
                setIsAddAccountOpen(true);
              }}
            >
              Thêm tài khoản
            </AddButton>
          </div>

          <div className="rounded-md border border-gray-100 dark:border-neutral-800 overflow-x-auto">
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
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {accounts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-6 text-center text-gray-500 dark:text-gray-400"
                    >
                      Chưa có tài khoản quản trị nào
                    </td>
                  </tr>
                ) : (
                  accounts.map((acc) => (
                    <tr key={acc.id}>
                      <td className="py-3.5 px-4 font-bold">{acc.name}</td>
                      <td className="py-3.5 px-3 font-mono">{acc.email}</td>
                      <td className="py-3.5 px-3">
                        <Badge variant="purple" size="xs">
                          {acc.roleName || "Admin"}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-3">
                        {acc.scope || "Toàn hệ thống"}
                      </td>
                      <td className="py-3.5 pr-4 text-right">
                        {String(acc.id) !== String(currentUserId) && (
                          <button
                            type="button"
                            onClick={() => handleDeleteAccount(acc.id)}
                            className="p-1.5 text-gray-600 dark:text-gray-400 hover:text-[#e06c75]/80 cursor-pointer"
                            title="Xóa tài khoản admin"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <Modal
            isOpen={isAddAccountOpen}
            onClose={() => {
              if (!savingAccount) setIsAddAccountOpen(false);
            }}
            title="Thêm Tài khoản Admin"
            maxWidth="max-w-md"
            footer={
              <>
                <button
                  type="button"
                  disabled={savingAccount}
                  onClick={() => setIsAddAccountOpen(false)}
                  className="px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  form="add-admin-form"
                  disabled={savingAccount}
                  className="px-4 py-2 text-xs font-semibold text-white bg-neutral-900 rounded-md cursor-pointer disabled:opacity-50"
                >
                  {savingAccount ? "Đang tạo..." : "Tạo"}
                </button>
              </>
            }
          >
            <form
              id="add-admin-form"
              onSubmit={handleAddAccount}
              className="space-y-4"
            >
              {accountError && (
                <div className="rounded-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                  {accountError}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Họ tên
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nhập họ tên"
                  value={newAccForm.name}
                  onChange={(e) =>
                    setNewAccForm({ ...newAccForm, name: e.target.value })
                  }
                  className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="admin2@trohub.vn"
                  value={newAccForm.email}
                  onChange={(e) =>
                    setNewAccForm({ ...newAccForm, email: e.target.value })
                  }
                  className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Mật khẩu (tối thiểu 6 ký tự)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Nhập mật khẩu"
                  value={newAccForm.password}
                  onChange={(e) =>
                    setNewAccForm({ ...newAccForm, password: e.target.value })
                  }
                  className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3 py-2 text-xs"
                />
              </div>
            </form>
          </Modal>
        </div>
      )}
    </div>
  );
}
