import React, { useState } from "react";
import {
  Home,
  FileText,
  AlertTriangle,
  LogOut,
  User,
  Calendar,
  Banknote,
  Send,
  CheckCircle2,
} from "lucide-react";
import Modal from "../ui/Modal";

// Dữ liệu hợp đồng mẫu
const MOCK_CONTRACT = {
  roomNumber: "P.101",
  houseName: "Nhà trọ Bình An",
  status: "Đang hiệu lực",
  landlord: {
    name: "Trần Thị Lan",
    phone: "0912345678",
  },
  tenant: {
    name: "Nguyễn Văn Test",
    phone: "0987654321",
  },
  financial: {
    price: "2.500.000 đ/tháng",
    deposit: "2.500.000 đ",
  },
  duration: {
    startDate: "01/01/2026",
    endDate: "31/12/2026",
  },
  rules: `1. Thanh toán tiền phòng đúng hạn từ ngày 01 đến ngày 05 hàng tháng.
2. Giữ gìn vệ sinh chung, không gây ồn ào sau 23h đêm.
3. Không tự ý sửa chữa, thay đổi kết cấu phòng khi chưa có sự đồng ý của chủ trọ.
4. Tắt các thiết bị điện, khóa vòi nước khi ra khỏi phòng.
5. Tuân thủ các quy định về an toàn phòng cháy chữa cháy và an ninh trật tự.`,
};

export default function TenantPortal({ user, onLogout }) {
  // State điều khiển các Modal
  const [isContractOpen, setIsContractOpen] = useState(false);
  const [isIssueOpen, setIsIssueOpen] = useState(false);

  // State form báo sự cố
  const [issueType, setIssueType] = useState("dien");
  const [issueContent, setIssueContent] = useState("");
  const [issueSent, setIssueSent] = useState(false);

  // Xử lý gửi báo cáo sự cố
  const handleSendIssue = (e) => {
    e.preventDefault();
    if (!issueContent.trim()) return;
    setIssueSent(true);
    setTimeout(() => {
      setIssueSent(false);
      setIssueContent("");
      setIsIssueOpen(false);
    }, 1500);
  };

  const tenantName = user?.name || MOCK_CONTRACT.tenant.name;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-r from-slate-50 to-neutral-100 dark:from-neutral-950 dark:to-neutral-900 text-neutral-800 dark:text-neutral-100 p-6 transition-colors duration-200">
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-neutral-900 p-8 shadow-xl border border-neutral-100 dark:border-neutral-800 text-center space-y-5">
        {/* Icon Header */}
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 mx-auto">
          <Home className="w-8 h-8" />
        </div>

        {/* Tiêu đề */}
        <div>
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
            Cổng Thông Tin Người Thuê
          </h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Xin chào <b>{tenantName}</b>!
          </p>
        </div>

        {/* Thẻ tóm tắt hóa đơn */}
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-left text-xs space-y-2">
          <div className="flex justify-between font-semibold text-emerald-900 dark:text-emerald-300">
            <span>Hóa đơn tháng này:</span>
            <b className="text-sm">3.067.500 đ</b>
          </div>
          <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
            <span>Trạng thái:</span>
            <b>Đã thanh toán</b>
          </div>
        </div>

        {/* Nhóm 2 nút: Xem hợp đồng & Báo sự cố */}
        <div className="grid grid-cols-2 gap-3 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setIsContractOpen(true)}
            className="flex items-center justify-center gap-2 p-3 rounded-xl bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 transition cursor-pointer"
          >
            <FileText className="w-4 h-4" /> Xem hợp đồng
          </button>
          <button
            type="button"
            onClick={() => setIsIssueOpen(true)}
            className="flex items-center justify-center gap-2 p-3 rounded-xl bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 transition cursor-pointer"
          >
            <AlertTriangle className="w-4 h-4" /> Báo sự cố
          </button>
        </div>

        {/* Điều hướng dưới */}
        <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex justify-between items-center px-2">
          <a
            href="/"
            className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
          >
            ← Về Trang chủ
          </a>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 text-xs font-semibold text-red-600 hover:text-red-700 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Đăng xuất
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* MODAL 1: CHI TIẾT HỢP ĐỒNG THUÊ PHÒNG                         */}
      {/* ============================================================ */}
      <Modal
        isOpen={isContractOpen}
        onClose={() => setIsContractOpen(false)}
        title="Chi tiết Hợp đồng thuê phòng"
        maxWidth="max-w-xl"
        footer={
          <button
            type="button"
            onClick={() => setIsContractOpen(false)}
            className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900 dark:hover:bg-neutral-200 transition cursor-pointer"
          >
            Đóng
          </button>
        }
      >
        <div className="space-y-4 text-xs sm:text-sm">
          {/* PHẦN 1: BOX XANH NHẠT - THÔNG TIN PHÒNG & BADGE */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300">
                <Home className="w-4 h-4" />
              </div>
              <div>
                <b className="text-sm sm:text-base text-neutral-900 dark:text-white font-bold block">
                  {MOCK_CONTRACT.roomNumber} - {MOCK_CONTRACT.houseName}
                </b>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  Hợp đồng thuê nhà ở
                </span>
              </div>
            </div>

            {/* Badge Đang hiệu lực */}
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {MOCK_CONTRACT.status}
            </span>
          </div>

          {/* PHẦN 2: GRID 2 CỘT - BÊN CHO THUÊ & BÊN THUÊ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Cột 1: Bên cho thuê */}
            <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-neutral-700 dark:text-neutral-200 text-xs">
                <User className="w-3.5 h-3.5 text-neutral-500" />
                <span>Bên cho thuê (Chủ trọ)</span>
              </div>
              <p className="font-semibold text-neutral-900 dark:text-white text-sm">
                {MOCK_CONTRACT.landlord.name}
              </p>
              <p className="text-neutral-500 dark:text-neutral-400 text-xs">
                SĐT: {MOCK_CONTRACT.landlord.phone}
              </p>
            </div>

            {/* Cột 2: Bên thuê */}
            <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-neutral-700 dark:text-neutral-200 text-xs">
                <User className="w-3.5 h-3.5 text-blue-500" />
                <span>Bên thuê (Khách trọ)</span>
              </div>
              <p className="font-semibold text-neutral-900 dark:text-white text-sm">
                {tenantName}
              </p>
              <p className="text-neutral-500 dark:text-neutral-400 text-xs">
                SĐT: {user?.phone || MOCK_CONTRACT.tenant.phone}
              </p>
            </div>
          </div>

          {/* PHẦN 3: GRID 2 CỘT - TÀI CHÍNH & THỜI HẠN */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Cột 1: Tài chính */}
            <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-neutral-700 dark:text-neutral-200 text-xs">
                <Banknote className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Tài chính</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-500 dark:text-neutral-400">Giá thuê:</span>
                <b className="text-neutral-900 dark:text-white">
                  {MOCK_CONTRACT.financial.price}
                </b>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-500 dark:text-neutral-400">Tiền cọc:</span>
                <b className="text-neutral-900 dark:text-white">
                  {MOCK_CONTRACT.financial.deposit}
                </b>
              </div>
            </div>

            {/* Cột 2: Thời hạn */}
            <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-neutral-700 dark:text-neutral-200 text-xs">
                <Calendar className="w-3.5 h-3.5 text-amber-500" />
                <span>Thời hạn hợp đồng</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-500 dark:text-neutral-400">Bắt đầu:</span>
                <b className="text-neutral-900 dark:text-white">
                  {MOCK_CONTRACT.duration.startDate}
                </b>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-500 dark:text-neutral-400">Kết thúc:</span>
                <b className="text-neutral-900 dark:text-white">
                  {MOCK_CONTRACT.duration.endDate}
                </b>
              </div>
            </div>
          </div>

          {/* PHẦN 4: NỘI QUY NHÀ TRỌ (WHITESPACE-PRE-LINE) */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-neutral-700 dark:text-neutral-200 text-xs">
              <FileText className="w-3.5 h-3.5 text-neutral-500" />
              <span>Nội quy nhà trọ & Điều khoản</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-200 dark:border-neutral-700/60 text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed whitespace-pre-line">
              {MOCK_CONTRACT.rules}
            </div>
          </div>
        </div>
      </Modal>

      {/* ============================================================ */}
      {/* MODAL 2: BÁO CÁO SỰ CỐ / GÓP Ý Ý KIẾN                         */}
      {/* ============================================================ */}
      <Modal
        isOpen={isIssueOpen}
        onClose={() => setIsIssueOpen(false)}
        title="Báo cáo sự cố / Góp ý"
        description="Gửi thông tin sự cố hư hỏng hoặc ý kiến phản hồi tới chủ trọ"
        maxWidth="max-w-lg"
        footer={
          <div className="flex items-center justify-end gap-2.5 w-full">
            <button
              type="button"
              onClick={() => setIsIssueOpen(false)}
              className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="issue-form"
              disabled={issueSent || !issueContent.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-amber-600 hover:bg-amber-700 text-white disabled:opacity-50 transition cursor-pointer"
            >
              {issueSent ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Đã gửi thành công!</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Gửi yêu cầu</span>
                </>
              )}
            </button>
          </div>
        }
      >
        <form id="issue-form" onSubmit={handleSendIssue} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              Loại sự cố / Yêu cầu
            </label>
            <select
              value={issueType}
              onChange={(e) => setIssueType(e.target.value)}
              className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 px-3 py-2 text-neutral-800 dark:text-neutral-200 outline-none focus:border-amber-500 transition cursor-pointer"
            >
              <option value="dien">Hỏng điện / Đèn / Ổ cắm</option>
              <option value="nuoc">Hỏng nước / Rò rỉ / Ống nước</option>
              <option value="thiet_bi">Hỏng điều hòa / Nóng lạnh / Máy giặt</option>
              <option value="an_ninh">An ninh / Khóa cửa / Thẻ từ</option>
              <option value="khac">Ý kiến đóng góp khác</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              Mô tả chi tiết vấn đề
            </label>
            <textarea
              rows={4}
              required
              value={issueContent}
              onChange={(e) => setIssueContent(e.target.value)}
              placeholder="Vui lòng mô tả cụ thể tình trạng sự cố (ví dụ: vòi hoa sen bị rò nước, điều hòa không mát...)"
              className="w-full rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 p-3 text-neutral-800 dark:text-neutral-200 outline-none focus:border-amber-500 transition resize-none"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
