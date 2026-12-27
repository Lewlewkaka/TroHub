import React, { useState, useEffect, useCallback, useRef } from "react";
import { useLocation } from "react-router-dom";
import {
  User,
  Building2,
  Home,
  Sparkles,
  Loader2,
  Receipt,
  CreditCard,
} from "lucide-react";
import ProfileHeader from "../profile/ProfileHeader";
import ProfileHeroSection from "../profile/ProfileHeroSection";
import ProfileTabs from "../profile/ProfileTabs";
import ProfileToast from "../profile/ProfileToast";
import ProfilePersonalTab from "../profile/ProfilePersonalTab";
import ProfilePropertiesTab from "../profile/ProfilePropertiesTab";
import ProfileResidenceTab from "../profile/ProfileResidenceTab";
import ProfileInvoicesTab from "../profile/ProfileInvoicesTab";
import ProfileSubscriptionTab from "../profile/ProfileSubscriptionTab";
import PaymentSection from "../ui/PaymentSection";
import api from "../util/api";
import { uploadImages } from "../util/upload";
import { useUser } from "../../context/UserContext";

const BANK_CODES = {
  Vietcombank: "VCB",
  MBBank: "MB",
  Techcombank: "TCB",
  BIDV: "BIDV",
  Agribank: "VBA",
  ACB: "ACB",
  Sacombank: "STB",
  VPBank: "VPB",
  TPBank: "TPB",
  VietinBank: "ICB",
};

export default function UserProfile() {
  const { refreshUser } = useUser();
  const location = useLocation();
  const isDashboard =
    location.pathname.startsWith("/dashboard") ||
    location.pathname.startsWith("/admin");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [detail, setDetail] = useState(null);

  const [activeTab, setActiveTab] = useState("personal");
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [toastMessage, setToastMessage] = useState(
    "Thông tin cá nhân đã được lưu thành công!",
  );
  const [paying, setPaying] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const avatarInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    cccd: "",
    cccdDate: "",
    cccdPlace: "",
    dob: "",
    gender: "",
    address: "",
    businessName: "",
    taxCode: "",
    bankName: "",
    bankAccount: "",
    bankOwner: "",
    bio: "",
  });

  const loadProfile = useCallback(async () => {
    try {
      const data = await api.get("/api/user/me");
      setDetail(data);

      const u = data?.user || (data?.id ? data : {});

      setAvatarUrl(u.avatar || null);

      setFormData({
        name: u.name || "",
        email: u.email || "",
        phone: u.phone && u.phone !== "Chưa có" ? u.phone : "",
        cccd: u.cccd || "",
        cccdDate: u.cccdIssueDate
          ? String(u.cccdIssueDate).split("T")[0]
          : "",
        cccdPlace: u.cccdIssuePlace || "",
        dob: u.dob ? String(u.dob).split("T")[0] : "",
        gender: u.gender || "Nam",
        address: u.address || "",
        bio: u.bio || "",
        businessName: u.businessName || "",
        taxCode: u.taxCode || "",
        bankName: u.bankName || "",
        bankAccount: u.bankAccount || "",
        bankOwner: u.bankOwner || "",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const user = detail?.user || (detail?.id ? detail : {});
  const contract = detail?.contract;
  const houses = detail?.houses || [];
  const invoices = detail?.invoices || [];

  const isLandlord = user.role === "LANDLORD";
  const isSuperAdmin = user.role === "SUPER_ADMIN";
  const isLocked = user.status === "SUSPENDED" || user.status === "BANNED";
  const isPaid = detail?.paymentStatus === "PAID";
  const hasNoRoom = !isLandlord && detail?.paymentStatus === "NO_ROOM";

  const subscription = detail?.subscription;
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const currentInvoice = invoices.find((inv) => inv.billingMonth === currentMonth);
  const unpaidInvoice =
    currentInvoice && currentInvoice.status !== "PAID" ? currentInvoice : null;
  const paymentAmount = isLandlord
    ? subscription?.price
    : (unpaidInvoice?.totalAmount ?? null);
  const paymentPeriod = isLandlord
    ? subscription?.packageName || null
    : unpaidInvoice?.billingMonth
      ? `Tháng ${unpaidInvoice.billingMonth}`
      : null;
  const paymentStatus = hasNoRoom
    ? "NO_ROOM"
    : isLandlord
      ? "UNPAID"
      : unpaidInvoice
        ? "UNPAID"
        : isPaid || currentInvoice?.status === "PAID"
          ? "PAID"
          : "NO_INVOICE";

  const paymentAccount = detail?.paymentAccount;
  const canBuildQr = paymentAmount != null && paymentAmount > 0;
  const qrUrl =
    paymentAccount?.qrCodeUrl ||
    (canBuildQr &&
    paymentAccount?.bankName &&
    paymentAccount?.accountNumber
      ? `https://img.vietqr.io/image/${
          BANK_CODES[paymentAccount.bankName] || paymentAccount.bankName
        }-${paymentAccount.accountNumber}-compact2.png?amount=${
          paymentAmount || 0
        }&addInfo=${encodeURIComponent(paymentPeriod || "")}&accountName=${encodeURIComponent(
          paymentAccount.accountName,
        )}`
      : null);

  const roomDisplay = isLandlord
    ? `${houses.length} dãy trọ`
    : contract?.room?.name || "Chưa xếp phòng";

  const dashboardLink = isSuperAdmin ? "/admin/dashboard" : "/dashboard";

  const totalRooms = houses.reduce((acc, p) => acc + (p.roomCount || 0), 0);

  const roleLabel = isSuperAdmin
    ? "Quản trị viên"
    : isLandlord
      ? "Chủ trọ (Landlord)"
      : "Khách thuê (Tenant)";

  const hasBankInfo = Boolean(
    formData.bankName ||
      formData.bankAccount ||
      formData.bankOwner ||
      formData.taxCode,
  );

  const showToast = (message) => {
    setToastMessage(message);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleSaveInfo = async (e) => {
    e.preventDefault();
    const name = formData.name.trim();
    const phone = formData.phone.trim();
    const cccd = formData.cccd.trim();
    if (!name) {
      alert("Họ và tên không được để trống.");
      return;
    }
    if (phone && !/^0[0-9]{9}$/.test(phone)) {
      alert("Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0 (VD: 0912345678).");
      return;
    }
    if (cccd && !/^[0-9]{12}$/.test(cccd)) {
      alert("Số CCCD phải gồm đúng 12 chữ số.");
      return;
    }
    try {
      const payload = {
        name,
        phone: phone || null,
        cccd: cccd || null,
        cccdIssueDate: formData.cccdDate || null,
        cccdIssuePlace: formData.cccdPlace.trim() || null,
        dob: formData.dob || null,
        gender: formData.gender || null,
        address: formData.address.trim() || null,
        bio: formData.bio.trim() || null,
      };
      await api.put("/api/user/me", payload);
      await refreshUser();
      showToast("Thông tin cá nhân đã được lưu thành công!");
    } catch (err) {
      alert("Lỗi khi lưu: " + err.message);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Vui lòng chọn file ảnh!");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const uploadData = await api.post("/api/upload", formData);
      const imageUrl = uploadData.url;

      await api.put("/api/user/me/avatar", { avatarUrl: imageUrl });
      setAvatarUrl(imageUrl);
      await loadProfile();
      showToast("Cập nhật avatar thành công!");
    } catch (err) {
      alert(err.message || "Không tải lên được ảnh");
    }
  };

  const handlePayInvoice = async (proofFile) => {
    if (!unpaidInvoice) {
      alert("Hoá đơn tháng này chưa được lập. Vui lòng liên hệ chủ trọ để tạo hoá đơn trước khi thanh toán.");
      return;
    }
    setPaying(true);
    try {
      let proofUrl = null;
      if (proofFile) {
        const [uploadedUrl] = await uploadImages([proofFile]);
        proofUrl = uploadedUrl;
      }

      const data = await api.post(
        "/invoice/me/pay",
        proofUrl ? { proofUrl } : {},
      );
      await loadProfile();
      showToast(data?.message || "Thanh toán thành công!");
    } catch (err) {
      alert(err.message);
    } finally {
      setPaying(false);
    }
  };

  const handlePaySubscription = async (proofFile) => {
    if (!subscription?.packageId) {
      alert("Bạn chưa có gói dịch vụ để gia hạn.");
      return;
    }
    setPaying(true);
    try {
      let proofUrl = null;
      if (proofFile) {
        const [uploadedUrl] = await uploadImages([proofFile]);
        proofUrl = uploadedUrl;
      }

      await api.post("/subscription/renew", {
        packageId: subscription.packageId,
        paymentMethod: "Chuyển khoản",
        ...(proofUrl ? { proofUrl } : {}),
      });
      await loadProfile();
      showToast(
        proofUrl
          ? "Đã gửi ảnh minh chứng và gia hạn gói thành công!"
          : "Gia hạn gói dịch vụ thành công!",
      );
    } catch (err) {
      alert(err.message || "Không thanh toán được gói dịch vụ");
    } finally {
      setPaying(false);
    }
  };

  const handleFieldChange = (field, val) =>
    setFormData((prev) => ({ ...prev, [field]: val }));

  const tabs = isLandlord
    ? [
        { id: "personal", label: "Hồ sơ cá nhân", icon: User },
        {
          id: "properties",
          label: "Cơ sở nhà trọ",
          icon: Building2,
          count: houses.length,
        },
        { id: "payment", label: "Thanh toán", icon: CreditCard },
        { id: "subscription", label: "Gói cước SaaS", icon: Sparkles },
      ]
    : [
        { id: "personal", label: "Hồ sơ cá nhân", icon: User },
        {
          id: "residence",
          label: "Phòng & Hợp đồng",
          icon: Home,
        },
        {
          id: "invoices",
          label: "Lịch sử hóa đơn",
          icon: Receipt,
          count: invoices.length,
        },
        ...(isSuperAdmin || hasNoRoom
          ? []
          : [{ id: "payment", label: "Đóng tiền", icon: CreditCard }]),
      ];

  if (loading) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center p-20">
        <Loader2 className="mb-3 h-8 w-8 animate-spin text-[#61afef]" />
        <p className="text-sm text-neutral-600 dark:text-neutral-500">Đang tải hồ sơ...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-20 text-center text-[#e06c75]">
        Lỗi tải dữ liệu: {error}
      </div>
    );
  }

  const currentUser = detail?.user || (detail?.id ? detail : {});

  return (
    <div className="w-full space-y-5">
      <input
        type="file"
        hidden
        ref={avatarInputRef}
        accept="image/*"
        onChange={handleAvatarUpload}
      />
      <ProfileHeader
        isDashboard={isDashboard}
        dashboardLink={dashboardLink}
        isLandlord={isLandlord}
        cccdVerified={Boolean(user.cccd || formData.cccd)}
      />

      <ProfileToast show={saveSuccess} message={toastMessage} />

      
      <div className="overflow-hidden rounded-md border border-neutral-200/90 bg-white shadow-xs transition-colors dark:border-neutral-800 dark:bg-neutral-900">
        <ProfileHeroSection
          embedded
          user={user}
          avatarUrl={avatarUrl || currentUser.avatar}
          onAvatarClick={() => avatarInputRef.current.click()}
          formData={formData}
          roleLabel={roleLabel}
          isLandlord={isLandlord}
          isSuperAdmin={isSuperAdmin}
          isLocked={isLocked}
          isPaid={isPaid}
          hasNoRoom={hasNoRoom}
          contract={contract}
          roomDisplay={roomDisplay}
          totalRooms={totalRooms}
          dashboardLink={dashboardLink}
        />

        <div className="border-t border-neutral-100 px-4 dark:border-neutral-800 sm:px-6">
          <ProfileTabs
            embedded
            tabs={tabs}
            activeTab={activeTab}
            onChange={setActiveTab}
          />
        </div>

        <div className="border-t border-neutral-100 bg-neutral-50/60 p-4 dark:border-neutral-800 dark:bg-neutral-950/30 sm:p-6">
          {activeTab === "personal" && (
            <ProfilePersonalTab
              formData={formData}
              user={user}
              hasBankInfo={hasBankInfo}
              onFieldChange={handleFieldChange}
              onSubmit={handleSaveInfo}
            />
          )}

          {activeTab === "properties" && (
            <ProfilePropertiesTab houses={houses} />
          )}

          {activeTab === "residence" && (
            <ProfileResidenceTab
              contract={contract}
              invoices={invoices}
              onContractTerminated={loadProfile}
            />
          )}

          {activeTab === "invoices" && (
            <ProfileInvoicesTab
              invoices={invoices}
              canPay={Boolean(contract) && Boolean(unpaidInvoice)}
              onPay={() => setActiveTab("payment")}
            />
          )}

          {activeTab === "payment" && !isSuperAdmin && (
            <PaymentSection
              role={user.role}
              amount={paymentAmount}
              period={paymentPeriod}
              status={paymentStatus}
              bankName={paymentAccount?.bankName}
              bankAccount={paymentAccount?.accountNumber}
              bankOwner={paymentAccount?.accountName}
              qrUrl={qrUrl}
              canPay={
                isLandlord
                  ? Boolean(subscription?.packageId)
                  : Boolean(unpaidInvoice)
              }
              onPay={
                isLandlord
                  ? subscription?.packageId
                    ? handlePaySubscription
                    : undefined
                  : handlePayInvoice
              }
              paying={paying}
            />
          )}

          {activeTab === "subscription" && <ProfileSubscriptionTab />}
        </div>
      </div>
    </div>
  );
}
