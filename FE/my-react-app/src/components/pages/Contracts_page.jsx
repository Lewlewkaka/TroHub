import React, { useEffect, useState } from "react";
import {
  Filter,
  Eye,
  FileCheck,
  Clock,
  Upload,
  DollarSign,
  Calculator,
  Printer,
} from "lucide-react";
import Modal from "../ui/Modal";
import DocumentViewer from "../ui/document/DocumentViewer";
import ContractDocument from "../ui/document/ContractDocument";
import Badge from "../ui/Badge";
import SearchBar from "../ui/SearchBar";
import AddButton from "../ui/Add_button";
import api from "../util/api";

const todayLocal = () => {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
};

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
  const mainTenant = tenants.find((t) => t.isMainTenant) || tenants[0] || {};

  return {
    id: contract.id,
    room: contract.roomName,
    house: contract.houseName,
    tenant: mainTenant.name || "Chưa có khách thuê",
    phone: mainTenant.phone || "—",
    startDate: contract.startDate ? contract.startDate.slice(0, 10) : "—",
    endDate: contract.endDate ? contract.endDate.slice(0, 10) : "—",
    deposit: Number(contract.deposit || 0),
    monthlyRent: Number(contract.roomPrice || 0),
    isActive: contract.isActive,
    ...getStatus(contract),
  };
};

export default function ContractsPage() {
  const [contracts, setContracts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    api
      .get("/contract/all")
      .then((data) => setContracts(data.map(mapContract)))
      .catch((error) => alert(error.message));
  }, []);

  const [statusFilter, setStatusFilter] = useState("all");

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingContract, setViewingContract] = useState(null);
  const [formData, setFormData] = useState({
    room: "P.101",
    house: "Ninh Kiều 1",
    tenant: "",
    phone: "",
    startDate: "2026-09-01",
    endDate: "2027-09-01",
    deposit: "2500000",
    monthlyRent: "2500000",
    note: "",
  });

  const [isTerminateModalOpen, setIsTerminateModalOpen] = useState(false);
  const [selectedContract, setSelectedContract] = useState(null);
  const [terminationForm, setTerminationForm] = useState({
    damageFee: "0",
    utilityDebt: "0",
    note: "Khách trả phòng đúng hạn, kiểm tra phòng sạch sẽ.",
  });

  const handleOpenAddModal = () => {
    setFormData({
      room: "P.103",
      house: "Ninh Kiều 1",
      tenant: "",
      phone: "",
      startDate: todayLocal(),
      endDate: "2027-08-31",
      deposit: "2500000",
      monthlyRent: "2500000",
      note: "",
    });
    setIsAddModalOpen(true);
  };

  const handleSaveContract = (e) => {
    e.preventDefault();
    if (!formData.tenant.trim() || !formData.room) {
      alert("Vui lòng nhập họ tên khách thuê và phòng!");
      return;
    }

    const newContract = {
      id: crypto.randomUUID(),
      room: formData.room,
      house: formData.house,
      tenant: formData.tenant,
      phone: formData.phone || "0900 000 000",
      startDate: formData.startDate,
      endDate: formData.endDate,
      deposit: Number(formData.deposit),
      monthlyRent: Number(formData.monthlyRent),
      status: "active",
      statusText: "Đang hiệu lực",
      statusVariant: "success",
      fileAttached: false,
    };

    setContracts([newContract, ...contracts]);
    setIsAddModalOpen(false);
    alert(`Tạo hợp đồng ${newContract.id} thành công!`);
  };

  const handleOpenTerminate = (contract) => {
    setSelectedContract(contract);
    setTerminationForm({
      damageFee: "0",
      utilityDebt: "0",
      note: "Khách trả phòng đúng hạn.",
    });
    setIsTerminateModalOpen(true);
  };

  const handleConfirmTerminate = () => {
    if (!selectedContract) return;
    setContracts((prev) =>
      prev.map((c) =>
        c.id === selectedContract.id
          ? {
              ...c,
              status: "terminated",
              statusText: "Đã thanh lý",
              statusVariant: "danger",
            }
          : c,
      ),
    );
    setIsTerminateModalOpen(false);
    alert(`Đã hoàn tất thanh lý hợp đồng ${selectedContract.id}!`);
  };

  const filteredContracts = contracts.filter((c) => {
    const matchesSearch =
      c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.tenant.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.room.toLowerCase().includes(searchTerm.toLowerCase());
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

        <AddButton onClick={handleOpenAddModal}>Tạo hợp đồng mới</AddButton>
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
            {filteredContracts.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-gray-50/70 dark:hover:bg-neutral-800/50 transition"
              >
                <td className="py-3.5 px-4 font-mono font-bold text-gray-900 dark:text-white">
                  {item.id}
                </td>

                <td className="py-3.5 px-3">
                  <span className="font-semibold text-gray-800 dark:text-gray-200 block">
                    {item.tenant}
                  </span>
                  <span className="text-[11px] text-gray-600 dark:text-gray-400 font-mono">
                    {item.phone}
                  </span>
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
                      onClick={() => setViewingContract(item)}
                      className="p-1.5 text-gray-600 dark:text-gray-400 hover:text-[#98c379]/80 hover:bg-[#98c379]/20 dark:hover:bg-neutral-800 rounded-md transition"
                      title="Xem chi tiết"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    {item.status !== "terminated" && (
                      <button
                        type="button"
                        onClick={() => handleOpenTerminate(item)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-[#e06c75] bg-[#e06c75]/10 hover:bg-[#e06c75]/20 rounded-md transition cursor-pointer"
                      >
                        Thanh lý
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filteredContracts.length === 0 && (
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

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Tạo Hợp đồng Thuê Phòng Mới"
        maxWidth="max-w-2xl"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-md transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSaveContract}
              className="px-5 py-2 text-xs font-semibold text-white bg-neutral-900 hover:bg-neutral-800 rounded-md shadow-md transition dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 cursor-pointer"
            >
              Ký & Lưu Hợp đồng
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveContract} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Chọn Phòng <span className="text-[#e06c75]">*</span>
              </label>
              <select
                value={formData.room}
                onChange={(e) =>
                  setFormData({ ...formData, room: e.target.value })
                }
                className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#61afef]"
              >
                <option value="P.101">P.101 - Nhà trọ Ninh Kiều 1</option>
                <option value="P.102">P.102 - Nhà trọ Ninh Kiều 1</option>
                <option value="P.103">P.103 - Nhà trọ Ninh Kiều 1</option>
                <option value="P.201">P.201 - Nhà trọ Ninh Kiều 2</option>
                <option value="P.202">P.202 - Nhà trọ Nam Long</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Tên khách thuê đại diện{" "}
                <span className="text-[#e06c75]">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="VD: Nguyễn Văn A"
                value={formData.tenant}
                onChange={(e) =>
                  setFormData({ ...formData, tenant: e.target.value })
                }
                className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#61afef]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Số điện thoại / Zalo
              </label>
              <input
                type="text"
                placeholder="VD: 0912 345 678"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#61afef]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Tiền cọc giữ chỗ (VNĐ) <span className="text-[#e06c75]">*</span>
              </label>
              <input
                type="number"
                required
                value={formData.deposit}
                onChange={(e) =>
                  setFormData({ ...formData, deposit: e.target.value })
                }
                className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#61afef]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Ngày bắt đầu HĐ
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) =>
                  setFormData({ ...formData, startDate: e.target.value })
                }
                className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#61afef]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Ngày kết thúc HĐ
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) =>
                  setFormData({ ...formData, endDate: e.target.value })
                }
                className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-[#61afef]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Đính kèm file Hợp đồng ký tay (PDF / Ảnh)
            </label>
            <div className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-200 dark:border-neutral-700 rounded-md transition hover:scale-[1.01] hover:border-neutral-400 dark:hover:border-neutral-500 cursor-pointer">
              <Upload className="w-6 h-6 text-gray-600 dark:text-gray-400 mb-1" />
              <span className="text-xs text-gray-600 dark:text-gray-500 font-medium">
                Bấm để tải file hoặc kéo thả vào đây
              </span>
              <span className="text-[10px] text-gray-600 dark:text-gray-400 mt-0.5">
                Hỗ trợ JPG, PNG, PDF tối đa 10MB
              </span>
            </div>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isTerminateModalOpen}
        onClose={() => setIsTerminateModalOpen(false)}
        title={`Thanh lý Hợp đồng ${selectedContract?.id} - Phòng ${selectedContract?.room}`}
        maxWidth="max-w-lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsTerminateModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-md transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleConfirmTerminate}
              className="px-5 py-2 text-xs font-semibold text-neutral-950 bg-[#e06c75] hover:bg-[#e06c75]/85 rounded-md shadow-md transition cursor-pointer"
            >
              Xác nhận Thanh lý HĐ
            </button>
          </>
        }
      >
        {selectedContract && (
          <div className="space-y-4">
            <div className="p-3 rounded-md bg-gray-50 dark:bg-neutral-800/60 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-500">Khách thuê:</span>
                <b className="text-gray-900 dark:text-white">
                  {selectedContract.tenant}
                </b>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-500">Tiền cọc ban đầu:</span>
                <b className="text-[#61afef]">
                  {selectedContract.deposit.toLocaleString("vi-VN")} đ
                </b>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Khấu trừ tiền điện nước còn nợ (VNĐ)
              </label>
              <input
                type="number"
                value={terminationForm.utilityDebt}
                onChange={(e) =>
                  setTerminationForm({
                    ...terminationForm,
                    utilityDebt: e.target.value,
                  })
                }
                className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2 text-xs outline-none focus:border-[#61afef]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Khấu trừ hư hỏng thiết bị (nếu có)
              </label>
              <input
                type="number"
                value={terminationForm.damageFee}
                onChange={(e) =>
                  setTerminationForm({
                    ...terminationForm,
                    damageFee: e.target.value,
                  })
                }
                className="w-full rounded-md border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2 text-xs outline-none focus:border-[#61afef]"
              />
            </div>

            {(() => {
              const refund =
                selectedContract.deposit -
                Number(terminationForm.utilityDebt || 0) -
                Number(terminationForm.damageFee || 0);

              return (
                <div className="p-4 rounded-md bg-[#98c379]/10 border border-[#98c379]/30 text-xs">
                  <div className="flex items-center justify-between text-[#98c379]">
                    <span className="font-semibold flex items-center gap-1">
                      <Calculator className="w-4 h-4" /> Số tiền thực tế hoàn
                      trả cho khách:
                    </span>
                    <b className="text-base font-extrabold">
                      {refund > 0 ? refund.toLocaleString("vi-VN") : 0} đ
                    </b>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </Modal>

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
            onClick={() =>
              alert("Chức năng in hợp đồng sẽ được hoàn thiện sau.")
            }
            className="inline-flex items-center gap-1.5 rounded bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 dark:border dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            In hợp đồng
          </button>
        }
      >
        {viewingContract && <ContractDocument contract={viewingContract} />}
      </DocumentViewer>
    </div>
  );
}
