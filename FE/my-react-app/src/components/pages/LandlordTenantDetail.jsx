import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ChevronRight,
  Eye,
  Home,
  Loader2,
  Lock,
  LockOpen,
  Receipt,
} from "lucide-react";
import ProfileHero from "../ui/ProfileHero";
import IdentityInfoCard from "../ui/IdentityInfoCard";
import DocumentViewer from "../ui/document/DocumentViewer";
import ContractDocument from "../ui/document/ContractDocument";
import PaymentProofButton from "../ui/PaymentProofButton";
import api from "../util/api";
import { getCurrentUser } from "../util/currentUser";

const fmtDate = (value) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "—";

const fmtMoney = (value) =>
  value != null ? `${new Intl.NumberFormat("vi-VN").format(value)} đ` : "—";

const fmtMonth = (value) => {
  if (!value) return "—";
  const [year, month] = value.split("-");
  return `Tháng ${month}/${year}`;
};

const INVOICE_LABELS = {
  PAID: { label: "Đã thanh toán", className: "bg-[#98c379]/10 text-[#98c379]" },
  UNPAID: { label: "Chưa thanh toán", className: "bg-[#e06c75]/10 text-[#e06c75]" },
};

export default function LandlordTenantDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const canLock = currentUser?.role === "SUPER_ADMIN";

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [contractView, setContractView] = useState(null);
  const [contractLoading, setContractLoading] = useState(false);
  const [contractError, setContractError] = useState("");

  useEffect(() => {
    const loadDetail = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await api.get(`/api/user/tenant-accounts/${id}`);
        setDetail(data);
      } catch (err) {
        setError(err.message || "Không tải được hồ sơ người thuê");
      } finally {
        setLoading(false);
      }
    };

    loadDetail();
  }, [id]);

  const user = detail?.user || {};
  const contract = detail?.contract;
  const invoices = detail?.invoices || [];
  const isLocked = user.status === "SUSPENDED" || user.status === "BANNED";

  const handleToggleLock = async () => {
    const action = isLocked ? "mở khóa" : "khóa";
    if (!window.confirm(`Bạn chắc muốn ${action} tài khoản ${user.name}?`)) {
      return;
    }

    setNotice("");
    try {
      const result = await api.patch(
        `/api/user/tenant-accounts/${user.id}/status`,
        { status: isLocked ? "ACTIVE" : "SUSPENDED" },
      );
      setDetail((prev) => ({
        ...prev,
        user: { ...prev.user, status: result.status },
      }));
      setNotice(`Đã ${action} tài khoản ${user.name}.`);
    } catch (err) {
      setError(err.message || `Không ${action} được tài khoản`);
    }
  };

  const handleViewContract = async () => {
    if (!contract) return;

    setContractLoading(true);
    setContractError("");
    try {
      const [list, me] = await Promise.all([
        api.get(`/contract/all?room_id=${contract.room.id}`),
        api.get("/api/user/me"),
      ]);
      const found = (list || []).find((item) => item.id === contract.id);
      if (!found) {
        setContractError(
          "Không tìm thấy hợp đồng của phòng này trong dữ liệu của bạn.",
        );
        return;
      }

      const tenant = found.tenants?.[0];

      setContractView({
        doc: {
          id: found.id,
          room: found.roomName,
          house: found.houseName,
          houseAddress: contract.house?.address,
          tenant: tenant?.name || user.name,
          phone: tenant?.phone || user.phone || "—",
          startDate: found.startDate ? found.startDate.slice(0, 10) : "",
          endDate: found.endDate ? found.endDate.slice(0, 10) : "",
          deposit: Number(found.deposit || 0),
          monthlyRent: Number(found.roomPrice || 0),
          statusText: found.isActive ? "Đang hiệu lực" : "Đã thanh lý",
        },
        landlord: {
          name: me?.user?.name,
          phone: me?.user?.phone,
          cccd: me?.user?.cccd || "Chưa cập nhật",
          cccdIssueDate: fmtDate(me?.user?.cccdIssueDate),
          cccdIssuePlace: me?.user?.cccdIssuePlace || "—",
          address: me?.user?.address || "Chưa cập nhật",
        },
        tenantProfile: {
          cccd: user.cccd || "Chưa cập nhật",
          cccdIssueDate: fmtDate(user.cccdIssueDate),
          cccdIssuePlace: user.cccdIssuePlace || "—",
          dob: user.dob ? String(new Date(user.dob).getFullYear()) : "—",
          gender: user.gender || "—",
          address: user.address || "Chưa cập nhật",
        },
      });
    } catch (err) {
      setContractError(err.message || "Không tải được hợp đồng");
    } finally {
      setContractLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20">
        <Loader2 className="mb-3 h-8 w-8 animate-spin text-[#61afef]" />
        <p className="text-xs text-neutral-600 dark:text-neutral-500">
          Đang tải hồ sơ người thuê...
        </p>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="space-y-3 p-10 text-center">
        <p className="text-sm font-semibold text-[#e06c75]">
          {error || "Không tìm thấy người thuê"}
        </p>
        <button
          type="button"
          onClick={() => navigate("/tenants")}
          className="cursor-pointer text-xs font-semibold text-[#61afef] hover:underline"
        >
          ← Về danh sách người thuê
        </button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400 sm:text-sm">
          <Link
            to="/dashboard"
            className="transition hover:text-neutral-900 dark:hover:text-white"
          >
            Tổng quan
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link
            to="/tenants"
            className="transition hover:text-neutral-900 dark:hover:text-white"
          >
            Người thuê
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-neutral-900 dark:text-white">
            {user.name}
          </span>
        </div>

        <button
          type="button"
          onClick={() => navigate("/tenants")}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-700 shadow-xs transition hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Về danh sách
        </button>
      </div>

      {notice && (
        <div className="rounded-md border border-[#98c379]/30 bg-[#98c379]/10 px-4 py-3 text-sm text-[#98c379]">
          {notice}
        </div>
      )}

      {contractError && (
        <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-4 py-3 text-sm text-[#e06c75]">
          {contractError}
        </div>
      )}

      <ProfileHero
        name={user.name}
        roleLabel="Khách thuê"
        businessName={`Phòng ở: ${contract?.room?.name || "Chưa xếp phòng"}`}
        email={user.email}
        phone={user.phone}
        address={user.address || "—"}
        partnerBadge="Khách thuê TrọHub"
        avatar={user.avatar}
        roleBadge={
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[#61afef]/10 px-2.5 py-1 text-xs font-bold text-[#61afef]">
              Khách thuê (TENANT)
            </span>
            <span
              className={`rounded-md border px-2.5 py-1 text-xs font-bold ${
                isLocked
                  ? "border-[#e06c75]/30 bg-[#e06c75]/10 text-[#e06c75]"
                  : "border-[#98c379]/30 bg-[#98c379]/10 text-[#98c379]"
              }`}
            >
              {user.status === "BANNED"
                ? "Bị ban"
                : user.status === "SUSPENDED"
                  ? "Tạm khóa"
                  : "Đang hoạt động"}
            </span>
          </div>
        }
        actions={
          canLock && (
          <button
            type="button"
            onClick={handleToggleLock}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition sm:px-5 sm:text-sm ${
              isLocked
                ? "bg-neutral-900 hover:bg-neutral-800 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
                : "bg-[#e06c75] hover:bg-[#e06c75]/85"
            }`}
          >
            {isLocked ? (
              <>
                <LockOpen className="h-4 w-4" />
                Mở khóa tài khoản
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                Khóa tài khoản
              </>
            )}
          </button>
          )
        }
        metrics={
          <>
            <div className="rounded-md border border-neutral-100 bg-neutral-50 p-3.5 text-center transition hover:bg-neutral-100/70 dark:border-neutral-800/80 dark:bg-neutral-800/60 dark:hover:bg-neutral-800 sm:p-4 sm:text-left">
              <span className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 sm:text-xs">
                Phòng đang ở
              </span>
              <span className="block truncate text-base font-bold text-neutral-950 dark:text-white sm:text-lg">
                {contract?.room?.name || "Chưa xếp phòng"}
              </span>
            </div>

            <div className="rounded-md border border-neutral-100 bg-neutral-50 p-3.5 text-center transition hover:bg-neutral-100/70 dark:border-neutral-800/80 dark:bg-neutral-800/60 dark:hover:bg-neutral-800 sm:p-4 sm:text-left">
              <span className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 sm:text-xs">
                Ngày tham gia
              </span>
              <span className="block text-base font-bold text-neutral-950 dark:text-white sm:text-lg">
                {fmtDate(user.createdAt)}
              </span>
            </div>

            <div className="rounded-md border border-neutral-100 bg-neutral-50 p-3.5 text-center transition hover:bg-neutral-100/70 dark:border-neutral-800/80 dark:bg-neutral-800/60 dark:hover:bg-neutral-800 sm:p-4 sm:text-left">
              <span className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 sm:text-xs">
                Trạng thái tài khoản
              </span>
              <span
                className={`block text-base font-bold sm:text-lg ${
                  isLocked ? "text-[#e06c75]" : "text-[#98c379]"
                }`}
              >
                {isLocked ? "Đã khóa" : "Hoạt động"}
              </span>
            </div>

            <div className="rounded-md border border-neutral-100 bg-neutral-50 p-3.5 text-center transition hover:bg-neutral-100/70 dark:border-neutral-800/80 dark:bg-neutral-800/60 dark:hover:bg-neutral-800 sm:p-4 sm:text-left">
              <span className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 sm:text-xs">
                Hóa đơn
              </span>
              <span className="block text-base font-bold text-neutral-950 dark:text-white sm:text-lg">
                {invoices.length} hóa đơn
              </span>
            </div>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <IdentityInfoCard
            data={{
              ...user,
              cccdDate: user.cccdIssueDate,
              cccdPlace: user.cccdIssuePlace,
            }}
            readOnly
            title="Thông tin cá nhân & định danh"
            subtitle="Dữ liệu khách thuê đã đăng ký trong hệ thống"
          />
        </div>

        <div className="space-y-4 rounded-md border border-neutral-200/80 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
          <div className="flex items-center gap-2 border-b border-neutral-100 pb-4 dark:border-neutral-800">
            <Home className="h-4 w-4 text-neutral-600 dark:text-neutral-400" />
            <h3 className="text-sm font-bold text-neutral-950 dark:text-white">
              Hợp đồng hiện tại
            </h3>
          </div>

          {contract ? (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="flex items-center justify-between border-b border-neutral-100 py-1.5 dark:border-neutral-800">
                <span className="text-neutral-600 dark:text-neutral-500">
                  Phòng
                </span>
                <b className="text-neutral-900 dark:text-white">
                  {contract.room.name}
                </b>
              </div>
              <div className="flex items-center justify-between border-b border-neutral-100 py-1.5 dark:border-neutral-800">
                <span className="text-neutral-600 dark:text-neutral-500">
                  Dãy trọ
                </span>
                <b className="text-neutral-900 dark:text-white">
                  {contract.house.name}
                </b>
              </div>
              <div className="flex items-center justify-between border-b border-neutral-100 py-1.5 dark:border-neutral-800">
                <span className="text-neutral-600 dark:text-neutral-500">
                  Thời hạn
                </span>
                <b className="text-neutral-900 dark:text-white">
                  {fmtDate(contract.startDate)} — {fmtDate(contract.endDate)}
                </b>
              </div>
              <div className="flex items-center justify-between border-b border-neutral-100 py-1.5 dark:border-neutral-800">
                <span className="text-neutral-600 dark:text-neutral-500">
                  Giá thuê
                </span>
                <b className="text-neutral-900 dark:text-white">
                  {fmtMoney(contract.room.price)}
                </b>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-neutral-600 dark:text-neutral-500">
                  Tiền cọc
                </span>
                <b className="text-neutral-900 dark:text-white">
                  {fmtMoney(contract.deposit)}
                </b>
              </div>

              <button
                type="button"
                onClick={handleViewContract}
                disabled={contractLoading}
                className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-xs font-semibold text-neutral-800 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700"
              >
                {contractLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
                {contractLoading ? "Đang tải hợp đồng..." : "Xem hợp đồng"}
              </button>
            </div>
          ) : (
            <p className="py-4 text-center text-xs text-neutral-600 dark:text-neutral-500">
              Khách thuê chưa có hợp đồng đang hoạt động.
            </p>
          )}
        </div>
      </div>

      <div className="w-full space-y-4 rounded-md border border-neutral-200/80 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 sm:p-7">
        <div className="flex items-center gap-2 border-b border-neutral-100 pb-4 dark:border-neutral-800">
          <Receipt className="h-4 w-4 text-neutral-600 dark:text-neutral-400" />
          <div>
            <h3 className="text-sm font-bold text-neutral-950 dark:text-white">
              Lịch sử hóa đơn ({invoices.length})
            </h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Theo dõi tình trạng thanh toán các kỳ hóa đơn
            </p>
          </div>
        </div>

        {invoices.length === 0 ? (
          <p className="py-8 text-center text-xs text-neutral-600 dark:text-neutral-500 sm:text-sm">
            Chưa có hóa đơn nào.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-neutral-200 text-[11px] uppercase tracking-wider text-neutral-600 dark:border-neutral-700 dark:text-neutral-500">
                  <th className="px-4 py-3">Mã hóa đơn</th>
                  <th className="px-4 py-3">Kỳ hóa đơn</th>
                  <th className="px-4 py-3">Tổng tiền</th>
                  <th className="px-4 py-3">Đã trả</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3">Minh chứng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {invoices.map((invoice) => {
                  const status =
                    INVOICE_LABELS[invoice.status] || INVOICE_LABELS.UNPAID;
                  return (
                    <tr
                      key={invoice.id}
                      className="transition hover:bg-neutral-50/50 dark:hover:bg-neutral-800/30"
                    >
                      <td className="px-4 py-3.5 font-mono text-[11px] font-medium">
                        {invoice.id.slice(0, 8)}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-neutral-900 dark:text-white">
                        {fmtMonth(invoice.billingMonth)}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-neutral-900 dark:text-white">
                        {fmtMoney(invoice.totalAmount)}
                      </td>
                      <td className="px-4 py-3.5 text-neutral-600 dark:text-neutral-300">
                        {fmtMoney(invoice.amountPaid)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-semibold ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        {invoice.paymentProof ? (
                          <PaymentProofButton url={invoice.paymentProof} />
                        ) : (
                          <span className="text-neutral-400 dark:text-neutral-600">
                            —
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <DocumentViewer
        isOpen={Boolean(contractView)}
        onClose={() => setContractView(null)}
        code={contractView?.doc.id}
        status={contractView?.doc.statusText}
        title="Hợp đồng cho thuê nhà ở"
        subtitle={
          contractView
            ? `Phòng ${contractView.doc.room} - ${contractView.doc.house}`
            : ""
        }
      >
        {contractView && (
          <ContractDocument
            contract={contractView.doc}
            landlord={contractView.landlord}
            tenantProfile={contractView.tenantProfile}
          />
        )}
      </DocumentViewer>
    </div>
  );
}
