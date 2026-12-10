const getDurationMonths = (start, end) => {
  const parse = (value) => {
    const parts = String(value || "").split("/");
    if (parts.length !== 3) return null;
    const [day, month, year] = parts.map(Number);
    return new Date(year, month - 1, day);
  };

  const startDate = parse(start);
  const endDate = parse(end);
  if (!startDate || !endDate) return "—";

  const days = (endDate.getTime() - startDate.getTime()) / 86400000;
  return Math.max(Math.round(days / 30.44), 0);
};

export default function PortalContractDocument({
  contract,
  tenantName,
  tenantPhone,
}) {
  const duration = getDurationMonths(
    contract?.duration?.startDate,
    contract?.duration?.endDate,
  );
  const landlord = contract?.landlord || {};
  const tenant = contract?.tenant || {};
  const [signedDay, signedMonth, signedYear] = String(
    contract?.duration?.startDate || "",
  ).split("/");

  return (
    <div className="rounded-md border border-neutral-200 bg-[#fcfbf7] p-6 font-serif text-[13px] leading-relaxed text-neutral-800 shadow-sm sm:p-10">
      <div className="mb-4 flex items-center justify-between font-sans text-[10px] uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
        <span>Mã hợp đồng: {contract?.id}</span>
        <span>{contract?.status}</span>
      </div>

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
        TP. Cần Thơ, ngày {signedDay || "—"} tháng{" "}
        {signedMonth ? Number(signedMonth) : "—"} năm {signedYear || "—"}
      </p>

      <p className="mt-4 text-justify">
        Căn cứ Bộ luật Dân sự số 91/2015/QH13 và Luật Nhà ở số 65/2014/QH13; căn
        cứ nhu cầu và khả năng của các bên, hôm nay hai bên chúng tôi gồm:
      </p>

      <div className="mt-4">
        <p className="font-bold">1. Bên cho thuê (Bên A):</p>
        <div className="mt-1 space-y-0.5 pl-4">
          <p>
            Ông/Bà: <b>{landlord.name || "—"}</b>
          </p>
          <p>
            CMND/CCCD số: {landlord.cccd || "Chưa cập nhật"} — cấp ngày{" "}
            {landlord.cccdIssueDate || "—"} tại {landlord.cccdIssuePlace || "—"}
          </p>
          <p>Hộ khẩu thường trú: {landlord.address || "Chưa cập nhật"}</p>
          <p>Điện thoại: {landlord.phone || "Chưa cập nhật"}</p>
          <p>
            Là chủ sở hữu dãy trọ <b>{contract?.houseName || "—"}</b> tại địa
            chỉ: {contract?.houseAddress || "—"}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <p className="font-bold">2. Bên thuê (Bên B):</p>
        <div className="mt-1 space-y-0.5 pl-4">
          <p>
            Ông/Bà: <b>{tenantName}</b>
          </p>
          <p>
            CMND/CCCD số: {tenant.cccd || "Chưa cập nhật"} — cấp ngày{" "}
            {tenant.cccdIssueDate || "—"} tại {tenant.cccdIssuePlace || "—"}
          </p>
          <p>
            Sinh năm: {tenant.dob || "—"} — Giới tính: {tenant.gender || "—"}
          </p>
          <p>Hộ khẩu thường trú: {tenant.address || "Chưa cập nhật"}</p>
          <p>Điện thoại: {tenantPhone}</p>
        </div>
      </div>

      <p className="mt-4 text-justify">
        Hai bên cùng thỏa thuận ký kết hợp đồng thuê nhà ở với các điều khoản
        sau:
      </p>

      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 1. Đối tượng và mục đích thuê</p>
        <p>
          1.1. Bên A đồng ý cho Bên B thuê toàn bộ phòng{" "}
          <b>{contract?.roomNumber || "—"}</b> thuộc dãy trọ{" "}
          <b>{contract?.houseName || "—"}</b>, địa chỉ:{" "}
          {contract?.houseAddress || "—"}.
        </p>
        <p>
          1.2. Mục đích thuê: để ở và sinh hoạt cá nhân. Bên B không được tự ý
          chuyển đổi mục đích sử dụng hoặc cho người khác thuê lại.
        </p>
      </div>

      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 2. Thời hạn thuê</p>
        <p>
          2.1. Thời hạn thuê là <b>{duration} tháng</b>, bắt đầu từ ngày{" "}
          <b>{contract?.duration?.startDate || "—"}</b> đến ngày{" "}
          <b>{contract?.duration?.endDate || "—"}</b>.
        </p>
        <p>
          2.2. Trước khi hết hạn 30 ngày, nếu hai bên có nhu cầu tiếp tục thì
          thương lượng gia hạn và ký phụ lục hợp đồng mới.
        </p>
      </div>

      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 3. Tiền thuê và tiền cọc</p>
        <p>
          3.1. Tiền thuê hàng tháng là <b>{contract?.financial?.price || "—"}</b>
          . Bên B thanh toán trước ngày 05 hàng tháng.
        </p>
        <p>
          3.2. Tiền cọc giữ chỗ là <b>{contract?.financial?.deposit || "—"}</b>,
          được hoàn trả khi kết thúc hợp đồng sau khi trừ các khoản nợ tiền
          phòng, điện, nước và chi phí hư hỏng (nếu có).
        </p>
        <p>
          3.3. Tiền điện, nước và các dịch vụ khác được tính theo chỉ số thực tế
          và bảng giá thỏa thuận của dãy trọ.
        </p>
      </div>

      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 4. Quyền và nghĩa vụ của các bên</p>
        <p className="font-semibold">4.1. Bên A có trách nhiệm:</p>
        <p className="pl-4">
          – Bàn giao phòng và trang thiết bị đúng hiện trạng đã thỏa thuận.
        </p>
        <p className="pl-4">
          – Đảm bảo điều kiện sinh hoạt, sửa chữa các hư hỏng thuộc kết cấu công
          trình.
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

      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 5. Nội quy dãy trọ</p>
        <p className="whitespace-pre-line pl-4">{contract?.rules || "—"}</p>
      </div>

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

      <div className="mt-4 space-y-1">
        <p className="font-bold">Điều 7. Điều khoản chung</p>
        <p>
          7.1. Hợp đồng này được lập thành 02 bản có giá trị pháp lý như nhau,
          mỗi bên giữ 1 bản.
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

      <div className="contract-signature mt-10 grid grid-cols-2 gap-6 text-center">
        <div>
          <p className="font-bold uppercase">Bên A</p>
          <p className="text-[11px] italic">(Ký, ghi rõ họ tên)</p>
          <p className="mt-16 text-sm font-semibold">{landlord.name || "—"}</p>
        </div>
        <div>
          <p className="font-bold uppercase">Bên B</p>
          <p className="text-[11px] italic">(Ký, ghi rõ họ tên)</p>
          <p className="mt-16 text-sm font-semibold">{tenantName}</p>
        </div>
      </div>
    </div>
  );
}
