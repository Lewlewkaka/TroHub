import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Crown,
  Info,
  Loader2,
  Package as PackageIcon,
  Star,
  Zap,
} from "lucide-react";
import Modal from "../ui/Modal";
import api from "../util/api";
import { useUser } from "../../context/UserContext";

const formatPrice = (value) => Number(value || 0).toLocaleString("vi-VN");

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("vi-VN") : "—";

function PlanIcon({ name, className }) {
  const value = String(name || "").toLowerCase();
  if (value.includes("enterprise") || value.includes("doanh nghiệp")) {
    return <Crown className={className} />;
  }
  if (value.includes("pro")) return <Zap className={className} />;
  if (value.includes("cơ bản") || value.includes("basic")) {
    return <Star className={className} />;
  }
  return <PackageIcon className={className} />;
}

function PlanCard({ plan, isCurrent, hasSubscription, onSelect }) {
  const actionLabel = isCurrent
    ? "Gia hạn"
    : hasSubscription
      ? "Nâng cấp"
      : "Đăng ký";

  return (
    <article className="flex h-full min-h-[360px] flex-col rounded-md border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow duration-200 hover:shadow-md sm:p-7 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex items-center gap-3.5">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-neutral-800 dark:text-neutral-300">
          <PlanIcon name={plan.name} className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
            {plan.name}
          </h2>
          {isCurrent && (
            <span className="mt-1 inline-flex rounded-full bg-[#98c379]/15 px-2 py-0.5 text-[10px] font-bold text-[#4e8a3d] dark:text-[#98c379]">
              Gói hiện tại
            </span>
          )}
        </div>
      </div>

      <p className="mt-4 min-h-[48px] text-sm leading-relaxed text-slate-500 sm:text-[15px] dark:text-neutral-400">
        {plan.description || "Gói dịch vụ quản lý nhà trọ của TrọHub."}
      </p>

      <div className="mt-6 rounded-md border border-slate-100 bg-slate-50/70 px-5 py-4 dark:border-neutral-800 dark:bg-neutral-800/40">
        <p className="text-xs text-slate-500 dark:text-neutral-400">Đơn giá:</p>
        <p className="mt-1.5 whitespace-nowrap text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {formatPrice(plan.price)} đ
          <span className="ml-1.5 text-sm font-medium tracking-normal text-slate-500 dark:text-neutral-400">
            / tháng
          </span>
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400 dark:text-neutral-500">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600 dark:bg-neutral-800 dark:text-neutral-300">
          {plan.maxRooms ? `Tối đa ${plan.maxRooms} phòng` : "Không giới hạn phòng"}
        </span>
        {plan.maxHouses ? (
          <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600 dark:bg-neutral-800 dark:text-neutral-300">
            {plan.maxHouses} dãy trọ
          </span>
        ) : null}
        <span className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600 dark:bg-neutral-800 dark:text-neutral-300">
          {plan.durationDays || 30} ngày
        </span>
      </div>

      <div className="mt-auto flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-5 dark:border-neutral-800">
        <a
          href="mailto:support@trohub.vn"
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
        >
          Tư vấn
        </a>
        <button
          type="button"
          onClick={() => onSelect(plan)}
          className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-neutral-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800 active:scale-95 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-white"
        >
          {actionLabel}
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
}

export default function PricingPage() {
  const navigate = useNavigate();
  const { user } = useUser();

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [subscription, setSubscription] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState(null);

  const isLandlord = user?.role === "LANDLORD";

  const loadPlans = useCallback(() => {
    api
      .get("/package/all")
      .then((data) => {
        const list = (Array.isArray(data) ? data : data?.data || [])
          .map((item) => ({
            id: item.id,
            name: item.name,
            price: Number(item.price || 0),
            durationDays: item.durationDays || 30,
            maxHouses: item.maxHouses || 0,
            maxRooms: item.maxRooms || 0,
            description: item.description || "",
          }))
          .sort((a, b) => a.price - b.price);
        setPlans(list);
      })
      .catch((err) => setLoadError(err.message || "Không tải được bảng giá"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadPlans();
  }, [loadPlans]);

  useEffect(() => {
    if (!isLandlord) return;
    api
      .get("/subscription/my")
      .then((data) => setSubscription(data))
      .catch(() => setSubscription(null));
  }, [isLandlord]);

  const retryLoadPlans = () => {
    setLoading(true);
    setLoadError("");
    loadPlans();
  };

  const activeSubscription = isLandlord ? subscription : null;
  const hasSubscription = Boolean(activeSubscription?.hasSubscription);
  const currentPlanId = hasSubscription ? activeSubscription?.packageId : null;
  const currentPlanName = hasSubscription ? activeSubscription?.packageName : null;

  const handleSelect = (plan) => {
    setActionError("");
    setSuccess(null);

    if (!user) {
      navigate("/login");
      return;
    }
    if (!isLandlord) {
      setActionError(
        "Chỉ tài khoản chủ trọ mới có thể đăng ký hoặc nâng cấp gói dịch vụ.",
      );
      return;
    }
    setSelectedPlan(plan);
  };

  const confirmSubscribe = async () => {
    if (!selectedPlan || submitting) return;
    setSubmitting(true);
    setActionError("");
    try {
      const data = await api.post("/subscription/renew", {
        packageId: selectedPlan.id,
        paymentMethod: "Chuyển khoản",
      });
      setSubscription(data);
      setSuccess({ ...data, packageName: data.packageName || selectedPlan.name });
      setSelectedPlan(null);
    } catch (err) {
      setActionError(err.message || "Không đăng ký được gói dịch vụ");
    } finally {
      setSubmitting(false);
    }
  };

  const closeModal = () => {
    if (submitting) return;
    setSelectedPlan(null);
    setActionError("");
  };

  const closeSuccess = () => {
    setSuccess(null);
  };

  const isCurrentPlan = (plan) => currentPlanId === plan.id;

  return (
    <main className="bg-neutral-50 py-16 sm:py-24 dark:bg-neutral-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600 shadow-sm dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
            <Info className="h-3.5 w-3.5" />
            Chỉ giới hạn theo số phòng · Không phí ẩn
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Bảng giá phù hợp cho mọi quy mô nhà trọ
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-500 dark:text-neutral-400">
            Chọn gói theo số phòng bạn đang quản lý. Đăng ký trong 30 giây và
            trải nghiệm miễn phí 30 ngày cùng Trọ Hub.
          </p>

          {isLandlord && hasSubscription && (
            <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#98c379]/30 bg-[#98c379]/10 px-3 py-1 text-[11px] font-semibold text-[#4e8a3d] dark:text-[#98c379]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Đang dùng {currentPlanName} · hết hạn {formatDate(activeSubscription.endDate)}
            </p>
          )}

          {actionError && (
            <div className="mt-4 flex items-center justify-center gap-2 rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-3 py-2 text-xs font-semibold text-[#e06c75]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {actionError}
            </div>
          )}
        </div>

        {loading ? (
          <div className="mt-12 flex items-center justify-center gap-2 py-16 text-sm text-slate-500 dark:text-neutral-400">
            <Loader2 className="h-5 w-5 animate-spin text-[#61afef]" />
            Đang tải bảng giá...
          </div>
        ) : loadError ? (
          <div className="mt-12 flex flex-col items-center gap-3 rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-4 py-10 text-center text-sm text-[#e06c75]">
            <AlertCircle className="h-5 w-5" />
            {loadError}
            <button
              type="button"
              onClick={retryLoadPlans}
              className="cursor-pointer rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900"
            >
              Thử lại
            </button>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {plans.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                isCurrent={isCurrentPlan(plan)}
                hasSubscription={hasSubscription}
                onSelect={handleSelect}
              />
            ))}
          </div>
        )}

        <div className="mt-8 flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-neutral-400">
          <Info className="h-4 w-4" />
          <span>Giá dịch vụ chưa bao gồm VAT.</span>
        </div>

        {!user && (
          <p className="mt-3 text-center text-xs text-slate-500 dark:text-neutral-400">
            Đã có tài khoản?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#61afef] hover:underline"
            >
              Đăng nhập
            </Link>{" "}
            để đăng ký gói dịch vụ.
          </p>
        )}
      </div>

      <Modal
        isOpen={Boolean(selectedPlan)}
        onClose={closeModal}
        title={selectedPlan ? `${selectedPlan.name}` : ""}
        description="Xác nhận gói dịch vụ bạn muốn dùng"
        maxWidth="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={closeModal}
              disabled={submitting}
              className="cursor-pointer rounded-md px-4 py-2 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-100 disabled:opacity-50 dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={confirmSubscribe}
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-neutral-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Đang xử lý...
                </>
              ) : (
                "Xác nhận đăng ký"
              )}
            </button>
          </>
        }
      >
        {selectedPlan && (
          <div className="space-y-4">
            {actionError && (
              <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-3 py-2 text-xs text-[#e06c75]">
                {actionError}
              </div>
            )}

            <div className="rounded-md border border-neutral-200 bg-neutral-50/70 p-4 dark:border-neutral-700 dark:bg-neutral-800/40">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Gói đã chọn
              </p>
              <p className="mt-1 text-base font-bold text-neutral-900 dark:text-white">
                {selectedPlan.name}
              </p>
              <p className="mt-1 text-sm text-neutral-700 dark:text-neutral-300">
                <b>{formatPrice(selectedPlan.price)} đ</b> /{" "}
                {selectedPlan.durationDays} ngày
              </p>
              <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-neutral-600 dark:text-neutral-400">
                <span className="rounded-full bg-white px-2 py-0.5 dark:bg-neutral-800">
                  {selectedPlan.maxRooms
                    ? `Tối đa ${selectedPlan.maxRooms} phòng`
                    : "Không giới hạn phòng"}
                </span>
                {selectedPlan.maxHouses ? (
                  <span className="rounded-full bg-white px-2 py-0.5 dark:bg-neutral-800">
                    {selectedPlan.maxHouses} dãy trọ
                  </span>
                ) : null}
              </div>
            </div>

            <p className="text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
              {isCurrentPlan(selectedPlan)
                ? "Gia hạn gói hiện tại: tạo gói mới, cộng thêm 6 tháng (180 ngày) tính từ ngày hết hạn hiện tại."
                : hasSubscription
                  ? `Gói ${currentPlanName} hiện tại sẽ được thay bằng gói mới, có hiệu lực ngay sau khi xác nhận.`
                  : "Gói sẽ có hiệu lực ngay sau khi xác nhận."}
            </p>

            <div className="flex items-start gap-2 rounded-md border border-[#e5c07b]/30 bg-[#e5c07b]/10 p-3 text-[11px] text-[#8a6d1f] dark:text-[#e5c07b]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Bản demo ghi nhận thanh toán chuyển khoản ngay khi xác nhận, chưa
                tích hợp cổng thanh toán trực tuyến.
              </span>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(success)}
        onClose={closeSuccess}
        title="Đăng ký thành công"
        description="Gói dịch vụ đã được kích hoạt cho tài khoản của bạn"
        maxWidth="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={closeSuccess}
              className="cursor-pointer rounded-md px-4 py-2 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
            >
              Ở lại trang giá
            </button>
            <button
              type="button"
              onClick={() => navigate("/rooms")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-neutral-900 px-5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700"
            >
              Vào quản lý phòng
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </>
        }
      >
        {success && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 rounded-md border border-[#98c379]/30 bg-[#98c379]/10 px-3 py-2 text-xs font-semibold text-[#4e8a3d] dark:text-[#98c379]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {success.packageName} đã được kích hoạt.
            </div>

            <div className="space-y-1.5 text-xs text-neutral-700 dark:text-neutral-300">
              <p>
                Hiệu lực đến:{" "}
                <b className="text-neutral-900 dark:text-white">
                  {formatDate(success.endDate)}
                </b>
              </p>
              {success.paymentAmount ? (
                <p>
                  Số tiền ghi nhận:{" "}
                  <b className="text-neutral-900 dark:text-white">
                    {formatPrice(success.paymentAmount)} đ
                  </b>
                </p>
              ) : null}
              {success.maxRooms ? (
                <p>
                  Sức chứa gói:{" "}
                  <b className="text-neutral-900 dark:text-white">
                    {success.usedRooms}/{success.maxRooms} phòng
                  </b>
                </p>
              ) : null}
            </div>

            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Toàn bộ phòng đang tạm đóng (nếu có) đã được mở lại theo gói mới.
            </p>
          </div>
        )}
      </Modal>
    </main>
  );
}
