import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Clock,
  DollarSign,
  Eye,
  FileCheck,
  Filter,
  Printer,
  Users,
} from "lucide-react";
import DocumentViewer from "../ui/document/DocumentViewer";
import ContractDocument from "../ui/document/ContractDocument";
import ContractFormModal from "../ui/contract/ContractFormModal";
import ContractTerminateModal from "../ui/contract/ContractTerminateModal";
import ContractTenantsModal from "../ui/contract/ContractTenantsModal";
import Badge from "../ui/Badge";
import SearchBar from "../ui/SearchBar";
import AddButton from "../ui/Add_button";
import api from "../util/api";

const getStatus = (contract) => {
  if (!contract.isActive) {
    return {
      status: "terminated",
      statusText: "Đã thanh lý",
      statusVariant: "danger",
    };
  }

  const days = Math.ceil(
    (new Date(contract.endDate).getTime() - Date.now()) / 86400000,
  );

  if (days < 0) {
    return {
      status: "expired",
      statusText: "Đã hết hạn",
      statusVariant: "danger",
    };
  }

  if (days <= 30) {
    return {
      status: "expiring",
      statusText: `Sắp hết hạn (${days} ngày)`,
      statusVariant: "warning",
    };
  }

  return {
    status: "active",
    statusText: "Đang hiệu lực",
    statusVariant: "success",
  };
};

const mapContract = (contract) => {
  const tenants = contract.tenants || [];
  const mainTenant =
    tenants.find((tenant) => tenant.isMainTenant) || tenants[0] || null;
  const coTenants = mainTenant
    ? tenants.filter((tenant) => tenant.tenantId !== mainTenant.tenantId)
    : [];

  return {
    id: contract.id,
    room: contract.roomName,
    house: contract.houseName,
    tenant: mainTenant?.name || "Chưa có khách thuê",
    phone: mainTenant?.phone || "Chưa có SĐT",
    tenants,
    mainTenant,
    coTenants,
    coTenantNames: coTenants.map((tenant) => tenant.name).filter(Boolean),
    capacity: Number(contract.capacity || 0),
    startDate: contract.startDate ? contract.startDate.slice(0, 10) : "—",
    endDate: contract.endDate ? contract.endDate.slice(0, 10) : "—",
    deposit: Number(contract.deposit || 0),
    monthlyRent: Number(contract.roomPrice || 0),
    isActive: contract.isActive,
    ...getStatus(contract),
  };
};

const PRINT_STYLES = `
  @media screen {
    #contract-print-root { display: none; }
  }
  @media print {
    @page { size: A4; margin: 12mm; }
    html, body {
      height: auto !important;
      overflow: visible !important;
      background: #fff !important;
    }
    body > *:not(#contract-print-root) { display: none !important; }
    #contract-print-root {
      display: block !important;
      color: #171717 !important;
      background: #fff !important;
    }
    #contract-print-root > div {
      padding: 0 !important;
      background: #fff !important;
    }
    #contract-print-root p { break-inside: avoid; }
    #contract-print-root .contract-signature { break-inside: avoid; }
  }
`;

export default function ContractsPage() {
  const [contracts, setContracts] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [viewingContract, setViewingContract] = useState(null);
  const [terminatingContract, setTerminatingContract] = useState(null);
  const [managingContractId, setManagingContractId] = useState(null);
  const managingContract =
    contracts.find((contract) => contract.id === managingContractId) || null;

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      api.get("/contract/all"),
      api.get("/api/rooms/landlord_get_room"),
      api.get("/contract/tenants"),
    ])
      .then(([contractList, roomList, tenantList]) => {
        if (cancelled) return;
        setContracts(contractList.map(mapContract));
        setRooms(roomList.filter((room) => room.status === "EMPTY"));
        setTenants(tenantList);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const refreshAll = async () => {
    const [contractList, roomList, tenantList] = await Promise.all([
      api.get("/contract/all"),
      api.get("/api/rooms/landlord_get_room"),
      api.get("/contract/tenants"),
    ]);
    setContracts(contractList.map(mapContract));
    setRooms(roomList.filter((room) => room.status === "EMPTY"));
    setTenants(tenantList);
  };

  const handleOpenForm = () => {
    setFormKey((prev) => prev + 1);
    setIsFormOpen(true);
  };

  const handleCreated = async () => {
    setIsFormOpen(false);
    await refreshAll();
    alert("Đã tạo hợp đồng mới. Phòng đã chuyển sang trạng thái đang thuê.");
  };

  const handleTerminated = async (result) => {
    setTerminatingContract(null);
    await refreshAll();
    const debtMessage =
      result.unpaidCount > 0
        ? ` Còn ${result.unpaidCount} hoá đơn chưa thu (${result.unpaidAmount.toLocaleString("vi-VN")} đ).`
        : "";
    alert(`Đã thanh lý hợp đồng phòng ${result.roomName}.${debtMessage}`);
  };

  const filteredContracts = contracts.filter((c) => {
    const keyword = searchTerm.trim().toLowerCase();
    const matchesSearch =
      c.id.toLowerCase().includes(keyword) ||
      c.tenant.toLowerCase().includes(keyword) ||
      c.coTenantNames.some((name) => name.toLowerCase().includes(keyword)) ||
      c.room.toLowerCase().includes(keyword);
    const matchesStatus = statusFilter === "all" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const activeCount = contracts.filter((c) => c.status === "active").length;
  const expiringCount = contracts.filter((c) => c.status === "expiring").length;
  const totalDeposit = contracts
    .filter((c) => c.status !== "terminated")
    .reduce((acc, curr) => acc + curr.deposit, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Quản lý Hợp đồng (Contracts)
            </h1>
            <Badge variant="info" size="xs">
              {contracts.length} hợp đồng
            </Badge>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Theo dõi thời hạn thuê phòng, quản lý tiền cọc và thanh lý trả phòng
          </p>
        </div>

        <AddButton onClick={handleOpenForm}>Tạo hợp đồng mới</AddButton>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs text-gray-600 dark:text-gray-500 font-medium">
                Hợp đồng hiệu lực
              </span>
              <h3 className="mt-1 text-base font-bold text-gray-900 dark:text-white">
                {activeCount} hợp đồng
              </h3>
            </div>
            <FileCheck
              className="h-5 w-5 shrink-0 text-neutral-600 dark:text-neutral-300"
              strokeWidth={1.6}
            />
          </div>
        </div>

        <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs text-gray-600 dark:text-gray-500 font-medium">
                Sắp hết hạn (&lt;30 ngày)
              </span>
              <h3 className="mt-1 text-base font-bold text-[#9a6700] dark:text-[#e5c07b]">
                {expiringCount} hợp đồng
              </h3>
            </div>
            <Clock
              className="h-5 w-5 shrink-0 text-neutral-600 dark:text-neutral-300"
              strokeWidth={1.6}
            />
          </div>
        </div>

        <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs text-gray-600 dark:text-gray-500 font-medium">
                Tổng tiền cọc đang giữ
              </span>
              <h3 className="mt-1 text-base font-bold text-[#2b6cb0] dark:text-[#61afef]">
                {totalDeposit.toLocaleString("vi-VN")} đ
              </h3>
            </div>
            <DollarSign
              className="h-5 w-5 shrink-0 text-neutral-600 dark:text-neutral-300"
              strokeWidth={1.6}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-[#e06c75]/30 bg-[#e06c75]/10 p-3 text-xs text-[#e06c75]">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between rounded-md bg-white dark:bg-neutral-900 p-4 border border-gray-100 dark:border-neutral-800 shadow-sm">
        <SearchBar
          placeholder="Tìm theo mã HĐ, tên khách thuê, số phòng..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50/50 dark:bg-neutral-800 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 outline-none focus:border-[#61afef] focus:bg-white dark:focus:bg-neutral-900 transition cursor-pointer"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Đang hiệu lực</option>
            <option value="expiring">Sắp hết hạn</option>
            <option value="expired">Đã hết hạn</option>
            <option value="terminated">Đã thanh lý</option>
          </select>
        </div>
      </div>

      <div className="rounded-md bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs text-gray-600 dark:text-gray-400">
          <thead>
            <tr className="border-b border-gray-100 dark:border-neutral-800 text-gray-600 dark:text-gray-500 font-semibold uppercase tracking-wider text-[11px]">
              <th className="py-3.5 px-4">Mã HĐ</th>
              <th className="py-3.5 px-3">Khách thuê</th>
              <th className="py-3.5 px-3">Phòng & Tòa</th>
              <th className="py-3.5 px-3">Thời hạn thuê</th>
              <th className="py-3.5 px-3">Tiền cọc</th>
              <th className="py-3.5 px-3">Giá thuê</th>
              <th className="py-3.5 px-3">Trạng thái</th>
              <th className="py-3.5 pr-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {loading && (
              <tr>
                <td
                  colSpan={8}
                  className="py-8 text-center text-gray-600 dark:text-gray-500"
                >
                  Đang tải danh sách hợp đồng...
                </td>
              </tr>
            )}

            {!loading &&
              filteredContracts.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-gray-50/70 dark:hover:bg-neutral-800/50 transition"
                >
                  <td className="py-3.5 px-4 font-mono font-bold text-gray-900 dark:text-white">
                    {item.id}
                  </td>

                  <td className="py-3.5 px-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-gray-800 dark:text-gray-200">
                        {item.tenant}
                      </span>
                      {item.coTenants.length > 0 && (
                        <span className="rounded border border-[#61afef]/30 bg-[#61afef]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#2b6cb0] dark:text-[#61afef]">
                          Chính
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-gray-600 dark:text-gray-400 font-mono">
                      {item.phone}
                    </span>
                    {item.coTenants.length > 0 && (
                      <span
                        className="mt-1 flex max-w-xs items-start gap-1 text-[11px] text-gray-600 dark:text-gray-400"
                        title={item.coTenantNames.join(", ")}
                      >
                        <Users className="mt-0.5 h-3 w-3 shrink-0" />
                        <span>
                          Ở ghép ({item.coTenants.length}):{" "}
                          {item.coTenantNames.join(", ")}
                        </span>
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-3">
                    <span className="font-semibold text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-neutral-800 px-2 py-0.5 rounded">
                      {item.room}
                    </span>
                    <span className="block text-[10px] text-gray-600 dark:text-gray-400 mt-0.5">
                      {item.house}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <span className="text-gray-700 dark:text-gray-300 font-medium">
                      {item.startDate} ➔ {item.endDate}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 font-semibold text-gray-800 dark:text-gray-200">
                    {item.deposit.toLocaleString("vi-VN")} đ
                  </td>

                  <td className="py-3.5 px-3 font-bold text-[#61afef]">
                    {item.monthlyRent.toLocaleString("vi-VN")} đ
                  </td>

                  <td className="py-3.5 px-3">
                    <Badge variant={item.statusVariant} dot size="xs">
                      {item.statusText}
                    </Badge>
                  </td>

                  <td className="py-3.5 pr-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setManagingContractId(item.id)}
                        className="p-1.5 text-gray-600 transition hover:bg-[#61afef]/15 hover:text-[#2b6cb0] dark:text-gray-400 dark:hover:text-[#61afef] rounded-md"
                        title={`Quản lý người ở ghép (${item.tenants.length} người)`}
                      >
                        <Users className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setViewingContract(item)}
                        className="p-1.5 text-gray-600 dark:text-gray-400 hover:text-[#98c379]/80 hover:bg-[#98c379]/20 dark:hover:bg-neutral-800 rounded-md transition"
                        title="Xem chi tiết"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {item.status !== "terminated" && (
                        <button
                          type="button"
                          onClick={() => setTerminatingContract(item)}
                          className="px-2.5 py-1 text-[11px] font-semibold text-[#e06c75] bg-[#e06c75]/10 hover:bg-[#e06c75]/20 rounded-md transition cursor-pointer"
                        >
                          Thanh lý
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

            {!loading && filteredContracts.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="py-8 text-center text-gray-600 dark:text-gray-500"
                >
                  Chưa có hợp đồng nào
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ContractFormModal
        key={formKey}
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        rooms={rooms}
        tenants={tenants}
        onCreated={handleCreated}
      />

      <ContractTerminateModal
        key={`terminate-${terminatingContract?.id || "empty"}`}
        isOpen={Boolean(terminatingContract)}
        onClose={() => setTerminatingContract(null)}
        contract={terminatingContract}
        onTerminated={handleTerminated}
      />

      <ContractTenantsModal
        key={`tenants-${managingContract?.id || "empty"}`}
        isOpen={Boolean(managingContract)}
        onClose={() => setManagingContractId(null)}
        contract={managingContract}
        availableTenants={tenants}
        onChanged={refreshAll}
      />

      <DocumentViewer
        isOpen={Boolean(viewingContract)}
        onClose={() => setViewingContract(null)}
        code={viewingContract?.id}
        status={viewingContract?.statusText}
        title="Hợp đồng cho thuê nhà ở"
        subtitle={
          viewingContract
            ? `Phòng ${viewingContract.room} - ${viewingContract.house}`
            : ""
        }
        actions={
          <button
            type="button"
            onClick={() => {
              if (!viewingContract) return;
              window.print();
            }}
            className="inline-flex items-center gap-1.5 rounded bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            In hợp đồng
          </button>
        }
      >
        {viewingContract && <ContractDocument contract={viewingContract} />}
      </DocumentViewer>

      {viewingContract &&
        createPortal(
          <div id="contract-print-root" aria-hidden="true">
            <style>{PRINT_STYLES}</style>
            <ContractDocument contract={viewingContract} />
          </div>,
          document.body,
        )}
    </div>
  );
}
