import React, { useState } from "react";
import {
  Filter,
  Eye,
  FileCheck,
  Clock,
  Upload,
  DollarSign,
  Calculator,
  Printer
} from "lucide-react";
import Modal from "../ui/Modal";
import Badge from "../ui/Badge";
import SearchBar from "../ui/SearchBar";
import AddButton from "../ui/Add_button";

const MOCK_CONTRACTS = [
  {
    id: "HD-2026-001",
    room: "P.101",
    house: "Ninh Kiều 1",
    tenant: "Nguyễn Văn Mười",
    phone: "0912 345 678",
    startDate: "2026-01-01",
    endDate: "2026-12-31",
    deposit: 2500000,
    monthlyRent: 2500000,
    status: "active",
    statusText: "Đang hiệu lực",
    statusVariant: "success",
    fileAttached: true,
  },
  {
    id: "HD-2026-002",
    room: "P.102",
    house: "Ninh Kiều 1",
    tenant: "Nguyễn Kiều Anh",
    phone: "0987 654 321",
    startDate: "2025-09-01",
    endDate: "2026-09-01",
    deposit: 2500000,
    monthlyRent: 2500000,
    status: "expiring",
    statusText: "Sắp hết hạn (4 ngày)",
    statusVariant: "warning",
    fileAttached: true,
  },
  {
    id: "HD-2026-003",
    room: "P.201",
    house: "Ninh Kiều 1",
    tenant: "Lâm Văn Hùng",
    phone: "0977 889 900",
    startDate: "2026-03-15",
    endDate: "2027-03-15",
    deposit: 2800000,
    monthlyRent: 2800000,
    status: "active",
    statusText: "Đang hiệu lực",
    statusVariant: "success",
    fileAttached: true,
  },
  {
    id: "HD-2026-004",
    room: "P.301",
    house: "Ninh Kiều 2",
    tenant: "Phạm Thu Hằng",
    phone: "0966 554 433",
    startDate: "2025-01-01",
    endDate: "2026-01-01",
    deposit: 2900000,
    monthlyRent: 2900000,
    status: "terminated",
    statusText: "Đã thanh lý",
    statusVariant: "danger",
    fileAttached: false,
  },
  {
    id: "HD-2026-005",
    room: "P.101",
    house: "Nam Long",
    tenant: "Võ Hoàng Yến",
    phone: "0911 223 344",
    startDate: "2026-06-01",
    endDate: "2027-06-01",
    deposit: 3200000,
    monthlyRent: 3200000,
    status: "active",
    statusText: "Đang hiệu lực",
    statusVariant: "success",
    fileAttached: true,
  },
];

// Thông tin bên cho thuê (chủ trọ đang đăng nhập)
const LANDLORD_INFO = {
  name: "Trần Thị Lan",
  phone: "0912 345 678",
  cccd: "123456789012",
  cccdIssueDate: "01/01/2020",
  cccdIssuePlace: "Công an TP. Cần Thơ",
  address: "Khu II, Đ. 3/2, Q. Ninh Kiều, TP. Cần Thơ",
};

// Địa chỉ từng dãy trọ
const HOUSE_ADDRESSES = {
  "Ninh Kiều 1": "Hẻm 132, Đường 3/2, Q. Ninh Kiều, TP. Cần Thơ",
  "Ninh Kiều 2": "Hẻm 132, Đường 3/2, Q. Ninh Kiều, TP. Cần Thơ",
  "Nam Long": "KDC Nam Long, Q. Cái Răng, TP. Cần Thơ",
};

// Hồ sơ định danh khách thuê (dữ liệu mẫu — BE lưu ở bảng User)
const TENANT_PROFILES = {
  "Nguyễn Văn Mười": {
    cccd: "012345678901",
    cccdIssueDate: "15/06/2021",
    cccdIssuePlace: "Công an TP. Cần Thơ",
    dob: "1990",
    gender: "Nam",
    address: "Ấp Mỹ Hòa, H. Bình Tân, Vĩnh Long",
  },
  "Nguyễn Kiều Anh": {
    cccd: "012345678902",
    cccdIssueDate: "20/09/2020",
    cccdIssuePlace: "Công an TP. Cần Thơ",
    dob: "1998",
    gender: "Nữ",
    address: "P. An Khánh, Q. Ninh Kiều, TP. Cần Thơ",
  },
  "Lâm Văn Hùng": {
    cccd: "012345678903",
    cccdIssueDate: "10/03/2019",
    cccdIssuePlace: "Công an TP. Cần Thơ",
    dob: "1978",
    gender: "Nam",
    address: "P. Xuân Khánh, Q. Ninh Kiều, TP. Cần Thơ",
  },
  "Phạm Thu Hằng": {
    cccd: "012345678904",
    cccdIssueDate: "05/12/2018",
    cccdIssuePlace: "Công an TP. Cần Thơ",
    dob: "1996",
    gender: "Nữ",
    address: "P. Hưng Lợi, Q. Ninh Kiều, TP. Cần Thơ",
  },
  "Võ Hoàng Yến": {
    cccd: "012345678905",
    cccdIssueDate: "22/07/2022",
    cccdIssuePlace: "Công an TP. Cần Thơ",
    dob: "2001",
    gender: "Nữ",
    address: "P. Cái Khế, Q. Ninh Kiều, TP. Cần Thơ",
  },
};

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("vi-VN");
};

const formatMoney = (value) => `${Number(value || 0).toLocaleString("vi-VN")} đ`;

const getDurationMonths = (start, end) => {
  const startDate = new Date(start);
  const endDate = new Date(end);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return "—";
  }
  const days = (endDate.getTime() - startDate.getTime()) / 86400000;
  return Math.max(Math.round(days / 30.44), 0);
};

/* ─── Bản xem trước hợp đồng (chỉ đọc, không input) ─────── */
function ContractDocument({ contract }) {
  const tenantInfo = TENANT_PROFILES[contract.tenant] || {};
  const houseAddress = HOUSE_ADDRESSES[contract.house] || "TP. Cần Thơ";
  const duration = getDurationMonths(contract.startDate, contract.endDate);
  const signedDate = new Date();

  return (
    <div className="rounded-2xl border border-neutral-200 bg-[#fcfbf7] p-6 font-serif text-[13px] leading-relaxed text-neutral-800 shadow-sm sm:p-10">
      {/* Mã hợp đồng */}
      <div className="mb-4 flex items-center justify-between text-[10px] font-sans uppercase tracking-wider text-neutral-400">
        <span>Mã hợp đồng: {contract.id}</span>
        <span>{contract.statusText}</span>
      </div>

      {/* Quốc hiệu */}
      <div className="text-center">
        <p className="text-sm font-bold uppercase tracking-wide">
          Cộng hòa xã hội chủ nghĩa Việt Nam
        </p>
        <p className="mt-0.5 text-sm font-bold">Độc lập – Tự do – Hạnh phúc</p>
        <div className="mx-auto mt-1.5 h-px w-40 bg-neutral-400" />
      </div>

      <h2 className="mt-7 text-center text-xl font-bold uppercase tracking-wide">
        Hợp đồng cho thuê nhà ở
      </h2>

      <p className="mt-2 text-right italic">
        TP. Cần Thơ, ngày {signedDate.getDate()} tháng{" "}
        {signedDate.getMonth() + 1} năm {signedDate.getFullYear()}
      </p>

      <p className="mt-4 text-justify">
        Căn cứ Bộ luật Dân sự số 91/2015/QH13 và Luật Nhà ở số 65/2014/QH13;
        căn cứ nhu cầu và khả năng của các bên, hôm nay hai bên chúng tôi gồm:
      </p>

      {/* Bên A */}
      <div className="mt-4">
        <p className="font-bold">1. Bên cho thuê (Bên A):</p>
        <div className="mt-1 space-y-0.5 pl-4">
          <p>
            Ông/Bà: <b>{LANDLORD_INFO.name}</b>
          </p>
          <p>
            CMND/CCCD số: {LANDLORD_INFO.cccd} — cấp ngày{" "}
            {LANDLORD_INFO.cccdIssueDate} tại {LANDLORD_INFO.cccdIssuePlace}
          </p>
          <p>Hộ khẩu thường trú: {LANDLORD_INFO.address}</p>
          <p>Điện thoại: {LANDLORD_INFO.phone}</p>
          <p>
            Là chủ sở hữu dãy trọ <b>{contract.house}</b> tại địa chỉ:{" "}
            {houseAddress}
          </p>
        </div>
      </div>

      {/* Bên B */}
      <div className="mt-4">
        <p className="font-bold">2. Bên thuê (Bên B):</p>
        <div className="mt-1 space-y-0.5 pl-4">
          <p>
            Ông/Bà: <b>{contract.tenant}</b>
          </p>
          <p>
            CMND/CCCD số: {tenantInfo.cccd || "Chưa cập nhật"} — cấp ngày{" "}
            {tenantInfo.cccdIssueDate || "—"} tại{" "}
            {tenantInfo.cccdIssuePlace || "—"}
          </p>
          <p>
            Sinh năm: {tenantInfo.dob || "—"} — Giới tính:{" "}
            {tenantInfo.gender || "—"}
          </p>
          <p>Hộ khẩu thường trú: {tenantInfo.address || "Chưa cập nhật"}</p>
          <p>Điện thoại: {contract.phone}</p>
        </div>
      </div>

      <p className="mt-4 text-justify">
        Hai bên cùng thỏa thuận ký kết hợp đồng thuê nhà ở với các điều khoản
        sau:
      </p>

      {/* Điều 1 */}
      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 1. Đối tượng và mục đích thuê</p>
        <p>
          1.1. Bên A đồng ý cho Bên B thuê toàn bộ phòng{" "}
          <b>{contract.room}</b> thuộc dãy trọ <b>{contract.house}</b>, địa chỉ:{" "}
          {houseAddress}.
        </p>
        <p>
          1.2. Mục đích thuê: để ở và sinh hoạt cá nhân. Bên B không được tự ý
          chuyển đổi mục đích sử dụng hoặc cho người khác thuê lại.
        </p>
      </div>

      {/* Điều 2 */}
      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 2. Thời hạn thuê</p>
        <p>
          2.1. Thời hạn thuê là <b>{duration} tháng</b>, bắt đầu từ ngày{" "}
          <b>{formatDate(contract.startDate)}</b> đến ngày{" "}
          <b>{formatDate(contract.endDate)}</b>.
        </p>
        <p>
          2.2. Trước khi hết hạn 30 ngày, nếu hai bên có nhu cầu tiếp tục thì
          thương lượng gia hạn và ký phụ lục hợp đồng mới.
        </p>
      </div>

      {/* Điều 3 */}
      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 3. Tiền thuê và tiền cọc</p>
        <p>
          3.1. Tiền thuê hàng tháng là <b>{formatMoney(contract.monthlyRent)}</b>
          /tháng. Bên B thanh toán trước ngày 05 hàng tháng.
        </p>
        <p>
          3.2. Tiền cọc giữ chỗ là <b>{formatMoney(contract.deposit)}</b>, được
          hoàn trả khi kết thúc hợp đồng sau khi trừ các khoản nợ tiền phòng,
          điện, nước và chi phí hư hỏng (nếu có).
        </p>
        <p>
          3.3. Tiền điện, nước và các dịch vụ khác được tính theo chỉ số thực tế
          và bảng giá thỏa thuận của dãy trọ.
        </p>
      </div>

      {/* Điều 4 */}
      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 4. Quyền và nghĩa vụ của các bên</p>
        <p className="font-semibold">4.1. Bên A có trách nhiệm:</p>
        <p className="pl-4">
          – Bàn giao phòng và trang thiết bị đúng hiện trạng đã thỏa thuận.
        </p>
        <p className="pl-4">
          – Đảm bảo điều kiện sinh hoạt, sửa chữa các hư hỏng thuộc kết cấu
          công trình.
        </p>
        <p className="pl-4">
          – Hoàn trả tiền cọc đúng thời hạn sau khi thanh lý hợp đồng.
        </p>
        <p className="font-semibold">4.2. Bên B có trách nhiệm:</p>
        <p className="pl-4">
          – Thanh toán đầy đủ tiền phòng và các khoản phí đúng hạn.
        </p>
        <p className="pl-4">
          – Giữ gìn vệ sinh, bảo quản tài sản và không gây ồn ào ảnh hưởng đến
          các hộ xung quanh.
        </p>
        <p className="pl-4">
          – Không tự ý sửa chữa, thay đổi kết cấu phòng khi chưa có sự đồng ý
          của Bên A.
        </p>
      </div>

      {/* Điều 5 */}
      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 5. Nội quy dãy trọ</p>
        <p className="pl-4">– Giữ trật tự chung, không gây ồn ào sau 23h00.</p>
        <p className="pl-4">
          – Khách vãng lai phải đăng ký với chủ trọ trước khi lưu trú qua đêm.
        </p>
        <p className="pl-4">
          – Tắt các thiết bị điện, khóa vòi nước khi ra khỏi phòng; tuân thủ quy
          định phòng cháy chữa cháy.
        </p>
        <p className="pl-4">– Không hút thuốc, không sử dụng chất cấm trong phòng.</p>
      </div>

      {/* Điều 6 */}
      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 6. Chấm dứt hợp đồng</p>
        <p>
          6.1. Một trong hai bên có quyền đơn phương chấm dứt hợp đồng khi bên
          còn lại vi phạm nghiêm trọng các điều khoản đã cam kết.
        </p>
        <p>
          6.2. Khi chấm dứt hợp đồng trước thời hạn, bên muốn chấm dứt phải báo
          trước cho bên còn lại ít nhất 30 ngày và bàn giao lại phòng đúng hiện
          trạng.
        </p>
      </div>

      {/* Điều 7 */}
      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 7. Điều khoản chung</p>
        <p>
          7.1. Hợp đồng này được lập thành 02 bản có giá trị pháp lý như nhau,
          mỗi bên giữ 01 bản.
        </p>
        <p>
          7.2. Mọi sửa đổi, bổ sung hợp đồng phải được hai bên thống nhất bằng
          văn bản và có chữ ký xác nhận.
        </p>
        <p>
          7.3. Hợp đồng có hiệu lực kể từ ngày ký cho đến khi hết thời hạn thuê
          hoặc hai bên thanh lý hợp đồng.
        </p>
      </div>

      {/* Chữ ký */}
      <div className="mt-10 grid grid-cols-2 gap-6 text-center">
        <div>
          <p className="font-bold uppercase">Bên A</p>
          <p className="text-[11px] italic">(Ký, ghi rõ họ tên)</p>
          <p className="mt-16 text-sm font-semibold">{LANDLORD_INFO.name}</p>
        </div>
        <div>
          <p className="font-bold uppercase">Bên B</p>
          <p className="text-[11px] italic">(Ký, ghi rõ họ tên)</p>
          <p className="mt-16 text-sm font-semibold">{contract.tenant}</p>
        </div>
      </div>
    </div>
  );
}

export default function ContractsPage() {
  const [contracts, setContracts] = useState(MOCK_CONTRACTS);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Modal Tạo Hợp đồng mới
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

  // Modal Thanh lý / Trả phòng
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
      startDate: new Date().toISOString().slice(0, 10),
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
      id: `HD-2026-${String(contracts.length + 1).padStart(3, "0")}`,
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
          ? { ...c, status: "terminated", statusText: "Đã thanh lý", statusVariant: "danger" }
          : c
      )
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
      {/* 1. HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Quản lý Hợp đồng (Contracts)</h1>
            <Badge variant="info" size="xs">
              {contracts.length} hợp đồng
            </Badge>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Theo dõi thời hạn thuê phòng, quản lý tiền cọc và thanh lý trả phòng
          </p>
        </div>

        <AddButton onClick={handleOpenAddModal}>
          Tạo hợp đồng mới
        </AddButton>
      </div>

      {/* 2. STATS SUMMARY */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Hợp đồng hiệu lực</span>
              <h3 className="mt-1 text-lg font-bold text-gray-900 dark:text-white">{activeCount} hợp đồng</h3>
            </div>
            <FileCheck className="h-6 w-6 shrink-0 text-neutral-400 dark:text-neutral-300" strokeWidth={1.6} />
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Sắp hết hạn (&lt;30 ngày)</span>
              <h3 className="mt-1 text-lg font-bold text-amber-600 dark:text-amber-400">{expiringCount} hợp đồng</h3>
            </div>
            <Clock className="h-6 w-6 shrink-0 text-neutral-400 dark:text-neutral-300" strokeWidth={1.6} />
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs text-gray-400 dark:text-gray-500 font-medium">Tổng tiền cọc đang giữ</span>
              <h3 className="mt-1 text-lg font-bold text-blue-600 dark:text-blue-400">
                {totalDeposit.toLocaleString("vi-VN")} đ
              </h3>
            </div>
            <DollarSign className="h-6 w-6 shrink-0 text-neutral-400 dark:text-neutral-300" strokeWidth={1.6} />
          </div>
        </div>
      </div>

      {/* 3. THANH TÌM KIẾM & BỘ LỌC */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between rounded-2xl bg-white dark:bg-neutral-900 p-4 border border-gray-100 dark:border-neutral-800 shadow-sm">
        <SearchBar
          placeholder="Tìm theo mã HĐ, tên khách thuê, số phòng..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50/50 dark:bg-neutral-800 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-neutral-900 transition cursor-pointer"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Đang hiệu lực</option>
            <option value="expiring">Sắp hết hạn</option>
            <option value="terminated">Đã thanh lý</option>
          </select>
        </div>
      </div>

      {/* 4. CONTRACTS TABLE */}
      <div className="rounded-2xl bg-white dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs text-gray-600 dark:text-gray-400">
          <thead>
            <tr className="border-b border-gray-100 dark:border-neutral-800 text-gray-400 dark:text-gray-500 font-semibold uppercase tracking-wider text-[11px]">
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
          <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
            {filteredContracts.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50/70 dark:hover:bg-neutral-800/50 transition">
                {/* Mã HĐ */}
                <td className="py-3.5 px-4 font-mono font-bold text-gray-900 dark:text-white">
                  {item.id}
                </td>

                {/* Khách thuê */}
                <td className="py-3.5 px-3">
                  <span className="font-semibold text-gray-800 dark:text-gray-200 block">
                    {item.tenant}
                  </span>
                  <span className="text-[11px] text-gray-400 font-mono">{item.phone}</span>
                </td>

                {/* Phòng */}
                <td className="py-3.5 px-3">
                  <span className="font-semibold text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-neutral-800 px-2 py-0.5 rounded">
                    {item.room}
                  </span>
                  <span className="block text-[10px] text-gray-400 mt-0.5">{item.house}</span>
                </td>

                {/* Thời hạn */}
                <td className="py-3.5 px-3 whitespace-nowrap">
                  <span className="text-gray-700 dark:text-gray-300 font-medium">
                    {item.startDate} ➔ {item.endDate}
                  </span>
                </td>

                {/* Tiền cọc */}
                <td className="py-3.5 px-3 font-semibold text-gray-800 dark:text-gray-200">
                  {item.deposit.toLocaleString("vi-VN")} đ
                </td>

                {/* Giá thuê */}
                <td className="py-3.5 px-3 font-bold text-blue-600 dark:text-blue-400">
                  {item.monthlyRent.toLocaleString("vi-VN")} đ
                </td>

                {/* Trạng thái */}
                <td className="py-3.5 px-3">
                  <Badge variant={item.statusVariant} dot size="xs">
                    {item.statusText}
                  </Badge>
                </td>

                {/* Thao tác */}
                <td className="py-3.5 pr-4 text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setViewingContract(item)}
                      className="p-1.5 text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-neutral-800 rounded-lg transition"
                      title="Xem chi tiết"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    {item.status !== "terminated" && (
                      <button
                        type="button"
                        onClick={() => handleOpenTerminate(item)}
                        className="px-2.5 py-1 text-[11px] font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 rounded-lg transition cursor-pointer"
                      >
                        Thanh lý
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 5. MODAL TẠO MỚI HỢP ĐỒNG */}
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
              className="px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-xl transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSaveContract}
              className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20 transition cursor-pointer"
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
                Chọn Phòng <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.room}
                onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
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
                Tên khách thuê đại diện <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="VD: Nguyễn Văn A"
                value={formData.tenant}
                onChange={(e) => setFormData({ ...formData, tenant: e.target.value })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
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
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Tiền cọc giữ chỗ (VNĐ) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                value={formData.deposit}
                onChange={(e) => setFormData({ ...formData, deposit: e.target.value })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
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
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                Ngày kết thúc HĐ
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Upload ảnh HĐ ký tay */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Đính kèm file Hợp đồng ký tay (PDF / Ảnh)
            </label>
            <div className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-200 dark:border-neutral-700 rounded-2xl transition hover:scale-[1.01] hover:border-neutral-400 dark:hover:border-neutral-500 cursor-pointer">
              <Upload className="w-6 h-6 text-gray-400 mb-1" />
              <span className="text-xs text-gray-500 font-medium">Bấm để tải file hoặc kéo thả vào đây</span>
              <span className="text-[10px] text-gray-400 mt-0.5">Hỗ trợ JPG, PNG, PDF tối đa 10MB</span>
            </div>
          </div>
        </form>
      </Modal>

      {/* 6. MODAL THANH LÝ / TRẢ PHÒNG & TÍNH HOÀN CỌC */}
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
              className="px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-xl transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleConfirmTerminate}
              className="px-5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-md shadow-red-500/20 transition cursor-pointer"
            >
              Xác nhận Thanh lý HĐ
            </button>
          </>
        }
      >
        {selectedContract && (
          <div className="space-y-4">
            <div className="p-3 rounded-xl bg-gray-50 dark:bg-neutral-800/60 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-500">Khách thuê:</span>
                <b className="text-gray-900 dark:text-white">{selectedContract.tenant}</b>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Tiền cọc ban đầu:</span>
                <b className="text-blue-600 dark:text-blue-400">{selectedContract.deposit.toLocaleString("vi-VN")} đ</b>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Khấu trừ tiền điện nước còn nợ (VNĐ)
              </label>
              <input
                type="number"
                value={terminationForm.utilityDebt}
                onChange={(e) => setTerminationForm({ ...terminationForm, utilityDebt: e.target.value })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2 text-xs outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Khấu trừ hư hỏng thiết bị (nếu có)
              </label>
              <input
                type="number"
                value={terminationForm.damageFee}
                onChange={(e) => setTerminationForm({ ...terminationForm, damageFee: e.target.value })}
                className="w-full rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-neutral-800 px-3.5 py-2 text-xs outline-none focus:border-blue-500"
              />
            </div>

            {/* Tính toán tiền hoàn lại */}
            {(() => {
              const refund =
                selectedContract.deposit -
                Number(terminationForm.utilityDebt || 0) -
                Number(terminationForm.damageFee || 0);

              return (
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs">
                  <div className="flex items-center justify-between text-emerald-800 dark:text-emerald-300">
                    <span className="font-semibold flex items-center gap-1">
                      <Calculator className="w-4 h-4" /> Số tiền thực tế hoàn trả cho khách:
                    </span>
                    <b className="text-base font-extrabold">{refund > 0 ? refund.toLocaleString("vi-VN") : 0} đ</b>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </Modal>

      {/* 7. MODAL XEM CHI TIẾT HỢP ĐỒNG (CHỈ ĐỌC) */}
      <Modal
        isOpen={Boolean(viewingContract)}
        onClose={() => setViewingContract(null)}
        title="Chi tiết hợp đồng"
        description={
          viewingContract
            ? `${viewingContract.id} · Phòng ${viewingContract.room} - ${viewingContract.house}`
            : ""
        }
        maxWidth="max-w-4xl"
        bodyClassName="text-sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setViewingContract(null)}
              className="px-4 py-2 text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-xl transition cursor-pointer"
            >
              Đóng
            </button>
            <button
              type="button"
              onClick={() =>
                alert("Chức năng in hợp đồng sẽ được hoàn thiện sau.")
              }
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20 transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              In hợp đồng
            </button>
          </>
        }
      >
        {viewingContract && <ContractDocument contract={viewingContract} />}
      </Modal>
    </div>
  );
}
