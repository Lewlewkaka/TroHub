import { useState } from "react";
import {
  CheckCircle2,
  CircleAlert,
  Crown,
  Loader2,
  Mail,
  Phone,
  Search,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import Modal from "../Modal";
import api from "../../util/api";

const getInitials = (name) =>
  (name || "")
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((word) => word[0])
    .join("")
    .toUpperCase() || "?";

export default function ContractTenantsModal({
  isOpen,
  onClose,
  contract,
  availableTenants = [],
  onChanged,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [busyKey, setBusyKey] = useState("");
  const [confirmingId, setConfirmingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  if (!contract) return null;

  const tenants = contract.tenants || [];
  const mainTenant = tenants.find((item) => item.isMainTenant) || tenants[0] || null;
  const memberCount = tenants.length;
  const capacity = Number(contract.capacity || 0);
  const remaining =
    capacity > 0 ? Math.max(capacity - memberCount, 0) : null;
  const isActive = Boolean(contract.isActive);
  const keyword = searchTerm.trim().toLowerCase();
  const filteredAvailable = availableTenants.filter(
    (tenant) =>
      tenant.name.toLowerCase().includes(keyword) ||
      (tenant.phone || "").toLowerCase().includes(keyword) ||
      (tenant.email || "").toLowerCase().includes(keyword),
  );

  const handleAdd = async (tenant) => {
    if (busyKey) return;
    if (remaining === 0) {
      setError(
        `Phòng ${contract.room} đã đủ sức chứa (${memberCount}/${capacity} người)`,
      );
      return;
    }
    setBusyKey(`add:${tenant.id}`);
    setError("");
    setNotice("");
    try {
      await api.post(`/contract/${contract.id}/tenants`, {
        tenantId: tenant.id,
      });
      await onChanged?.();
      setNotice(`Đã thêm ${tenant.name} vào phòng ${contract.room} làm người ở ghép`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyKey("");
    }
  };

  const handleSetMain = async (tenant) => {
    if (busyKey) return;
    setBusyKey(`main:${tenant.tenantId}`);
    setError("");
    setNotice("");
    setConfirmingId("");
    try {
      await api.patch(
        `/contract/${contract.id}/tenants/${tenant.tenantId}/main`,
      );
      await onChanged?.();
      setNotice(`${tenant.name} đã trở thành người thuê chính của phòng ${contract.room}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyKey("");
    }
  };

  const handleRemove = async (tenant) => {
    if (busyKey) return;
    setBusyKey(`remove:${tenant.tenantId}`);
    setError("");
    setNotice("");
    try {
      await api.delete(
        `/contract/${contract.id}/tenants/${tenant.tenantId}`,
      );
      await onChanged?.();
      setConfirmingId("");
      setNotice(`Đã xoá ${tenant.name} khỏi phòng ${contract.room}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyKey("");
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Quản lý người ở ghép"
      description={`${contract.id} · Phòng ${contract.room} — ${contract.house}`}
      maxWidth="max-w-xl"
      bodyClassName="space-y-4 text-sm"
      footer={
        <div className="flex w-full items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
          >
            Đóng
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-2 rounded-md border border-neutral-100 bg-neutral-50 p-3 text-xs sm:grid-cols-3 dark:border-neutral-800 dark:bg-neutral-800/40">
        <div>
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-500">
            Phòng
          </span>
          <b className="mt-0.5 block text-neutral-900 dark:text-white">
            {contract.room}
          </b>
          <span className="text-[11px] text-neutral-600 dark:text-neutral-400">
            {contract.house}
          </span>
        </div>
        <div>
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-500">
            Sức chứa
          </span>
          <b className="mt-0.5 block text-neutral-900 dark:text-white">
            {capacity > 0 ? `${memberCount}/${capacity} người` : `${memberCount} người`}
          </b>
          <span className="text-[11px] text-neutral-600 dark:text-neutral-400">
            {remaining === null
              ? "Không giới hạn"
              : remaining > 0
                ? `Còn ${remaining} chỗ trống`
                : "Đã đủ người"}
          </span>
        </div>
        <div>
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-600 dark:text-neutral-500">
            Trạng thái hợp đồng
          </span>
          <span
            className={`mt-1 inline-flex items-center rounded border px-2 py-0.5 text-[10px] font-semibold ${
              isActive
                ? "border-[#98c379]/30 bg-[#98c379]/10 text-[#2f7d32] dark:text-[#98c379]"
                : "border-[#e06c75]/30 bg-[#e06c75]/10 text-[#e06c75]"
            }`}
          >
            {isActive ? "Đang hiệu lực" : "Đã thanh lý"}
          </span>
        </div>
      </div>

      {!isActive && (
        <div className="flex items-start gap-2 rounded-md border border-[#e5c07b]/30 bg-[#e5c07b]/10 p-3 text-xs text-[#9a6700] dark:text-[#e5c07b]">
          <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Hợp đồng đã thanh lý nên chỉ xem được danh sách thành viên, không
            thêm/xoá hay đổi người thuê chính được nữa.
          </span>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 p-3 text-xs text-[#e06c75]">
          <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="flex items-start gap-2 rounded-md border border-[#98c379]/30 bg-[#98c379]/10 p-3 text-xs text-[#2f7d32] dark:text-[#98c379]">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-neutral-900 dark:text-white">
            <Users className="h-4 w-4 text-neutral-500 dark:text-neutral-400" />
            Thành viên trong hợp đồng
          </h3>
          <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
            {memberCount} người
          </span>
        </div>

        {tenants.length === 0 ? (
          <p className="rounded-md border border-dashed border-neutral-200 p-4 text-center text-xs text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
            Hợp đồng chưa có người thuê nào.
          </p>
        ) : (
          <div className="space-y-2">
            {tenants.map((tenant) => {
              const isMain = mainTenant?.tenantId === tenant.tenantId;
              const isRemoving = busyKey === `remove:${tenant.tenantId}`;
              const isChangingMain = busyKey === `main:${tenant.tenantId}`;

              return (
                <div
                  key={tenant.tenantId}
                  className={`rounded-md border p-3 ${
                    isMain
                      ? "border-[#61afef]/40 bg-[#61afef]/5"
                      : "border-neutral-100 bg-white dark:border-neutral-800 dark:bg-neutral-900"
                  }`}
                >
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          isMain
                            ? "bg-[#61afef]/15 text-[#2b6cb0] dark:text-[#61afef]"
                            : "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
                        }`}
                      >
                        {getInitials(tenant.name)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="truncate text-sm font-semibold text-neutral-900 dark:text-white">
                            {tenant.name}
                          </p>
                          <span
                            className={`shrink-0 rounded border px-1.5 py-0.5 text-[9px] font-bold ${
                              isMain
                                ? "border-[#61afef]/30 bg-[#61afef]/10 text-[#2b6cb0] dark:text-[#61afef]"
                                : "border-neutral-200 bg-neutral-50 text-neutral-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300"
                            }`}
                          >
                            {isMain ? "Người thuê chính" : "Người ở ghép"}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-neutral-600 dark:text-neutral-400">
                          <span className="inline-flex items-center gap-1">
                            <Phone className="h-3 w-3 shrink-0" />
                            {tenant.phone || "Chưa có SĐT"}
                          </span>
                          {tenant.email && (
                            <span className="inline-flex items-center gap-1">
                              <Mail className="h-3 w-3 shrink-0" />
                              {tenant.email}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {isActive && !isMain && (
                      <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:justify-end">
                        {confirmingId === tenant.tenantId ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleRemove(tenant)}
                              disabled={Boolean(busyKey)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#e06c75] px-2.5 py-1 text-[11px] font-semibold text-neutral-950 transition hover:bg-[#e06c75]/85 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isRemoving && (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              )}
                              Xác nhận xoá
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmingId("")}
                              disabled={Boolean(busyKey)}
                              className="cursor-pointer rounded-md border border-neutral-200 px-2.5 py-1 text-[11px] font-semibold text-neutral-600 transition hover:bg-neutral-50 disabled:opacity-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                            >
                              Huỷ
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleSetMain(tenant)}
                              disabled={Boolean(busyKey)}
                              title="Chuyển người này thành người thuê chính"
                              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#61afef]/30 bg-[#61afef]/10 px-2.5 py-1 text-[11px] font-semibold text-[#2b6cb0] transition hover:bg-[#61afef]/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-[#61afef]"
                            >
                              {isChangingMain ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Crown className="h-3 w-3" />
                              )}
                              Làm chính
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmingId(tenant.tenantId);
                                setError("");
                              }}
                              disabled={Boolean(busyKey)}
                              title="Xoá khỏi hợp đồng"
                              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 px-2.5 py-1 text-[11px] font-semibold text-[#e06c75] transition hover:bg-[#e06c75]/20 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Trash2 className="h-3 w-3" />
                              Xoá
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {isActive && memberCount > 1 && (
          <p className="text-[11px] leading-relaxed text-neutral-600 dark:text-neutral-400">
            Người thuê chính không xoá trực tiếp được. Muốn thay người chính, bấm
            “Làm chính” ở người khác trước rồi mới xoá người cũ.
          </p>
        )}
      </section>

      {isActive && (
        <section className="space-y-2 border-t border-neutral-100 pt-4 dark:border-neutral-800">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-neutral-900 dark:text-white">
              <UserPlus className="h-4 w-4 text-neutral-500 dark:text-neutral-400" />
              Thêm người ở ghép
            </h3>
            {remaining !== null && (
              <span className="text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
                {remaining > 0 ? `Còn ${remaining} chỗ` : "Đã đủ sức chứa"}
              </span>
            )}
          </div>

          {remaining === 0 ? (
            <p className="rounded-md border border-[#e5c07b]/30 bg-[#e5c07b]/10 p-3 text-xs text-[#9a6700] dark:text-[#e5c07b]">
              Phòng {contract.room} đã đủ sức chứa ({memberCount}/{capacity}{" "}
              người). Muốn thêm người, hãy xoá bớt người ở ghép hoặc tăng sức
              chứa của phòng.
            </p>
          ) : (
            <>
              <p className="text-[11px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                Chỉ hiện khách thuê đang hoạt động và chưa có hợp đồng thuê
                phòng nào khác. Người được thêm sẽ thấy hợp đồng trong trang cá
                nhân và nhận thông báo hoá đơn của phòng.
              </p>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Tìm theo tên, số điện thoại hoặc email..."
                  className="w-full rounded-md border border-neutral-200 bg-neutral-50 py-2 pl-9 pr-3 text-xs text-neutral-900 outline-none focus:border-[#61afef] dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100"
                />
              </div>

              {availableTenants.length === 0 ? (
                <p className="rounded-md border border-dashed border-neutral-200 p-3 text-center text-xs text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
                  Không còn khách thuê nào đủ điều kiện để thêm (mọi khách thuê
                  đang hoạt động đều đã có hợp đồng thuê phòng).
                </p>
              ) : filteredAvailable.length === 0 ? (
                <p className="rounded-md border border-dashed border-neutral-200 p-3 text-center text-xs text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
                  Không tìm thấy khách thuê phù hợp.
                </p>
              ) : (
                <div className="max-h-48 space-y-1.5 overflow-y-auto rounded-md border border-neutral-100 p-1.5 dark:border-neutral-800">
                  {filteredAvailable.map((tenant) => {
                    const isAdding = busyKey === `add:${tenant.id}`;
                    return (
                      <div
                        key={tenant.id}
                        className="flex items-center justify-between gap-2 rounded-md border border-neutral-100 p-2 text-xs transition hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-800/50"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-neutral-800 dark:text-neutral-200">
                            {tenant.name}
                          </p>
                          <p className="truncate text-[11px] text-neutral-600 dark:text-neutral-400">
                            {tenant.phone || "Chưa có SĐT"}
                            {tenant.email ? ` · ${tenant.email}` : ""}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAdd(tenant)}
                          disabled={Boolean(busyKey)}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md bg-neutral-900 px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200"
                        >
                          {isAdding ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <UserPlus className="h-3 w-3" />
                          )}
                          {isAdding ? "Đang thêm" : "Thêm"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </section>
      )}
    </Modal>
  );
}
