import React from "react";

const LANDLORD_INFO = {
  name: "Trần Thị Lan",
  phone: "0912 345 678",
  cccd: "123456789012",
  cccdIssueDate: "01/01/2020",
  cccdIssuePlace: "Công an TP. Cần Thơ",
  address: "Khu II, Đ. 3/2, Q. Ninh Kiều, TP. Cần Thơ",
};

const HOUSE_ADDRESSES = {
  "Ninh Kiều 1": "Hẻm 132, Đường 3/2, Q. Ninh Kiều, TP. Cần Thơ",
  "Ninh Kiều 2": "Hẻm 132, Đường 3/2, Q. Ninh Kiều, TP. Cần Thơ",
  "Nam Long": "KDC Nam Long, Q. Cái Răng, TP. Cần Thơ",
};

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

export default function ContractDocument({ contract, landlord, tenantProfile }) {
  const landlordInfo = { ...LANDLORD_INFO };
  Object.entries(landlord || {}).forEach(([key, value]) => {
    if (value) landlordInfo[key] = value;
  });
  const tenantInfo = tenantProfile || TENANT_PROFILES[contract.tenant] || {};
  const houseAddress =
    contract.houseAddress || HOUSE_ADDRESSES[contract.house] || "TP. Cần Thơ";
  const duration = getDurationMonths(contract.startDate, contract.endDate);
  const [signedYear, signedMonth, signedDay] = (contract.startDate || "").split("-");

  return (
    <div className="w-full px-4 py-8 font-serif text-[13px] leading-relaxed text-neutral-800 sm:px-10">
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
        Căn cứ Bộ luật Dân sự số 91/2015/QH13 và Luật Nhà ở số 65/2014/QH13;
        căn cứ nhu cầu và khả năng của các bên, hôm nay hai bên chúng tôi gồm:
      </p>

      <div className="mt-4">
        <p className="font-bold">1. Bên cho thuê (Bên A):</p>
        <div className="mt-1 space-y-0.5 pl-4">
          <p>
            Ông/Bà: <b>{landlordInfo.name}</b>
          </p>
          <p>
            CMND/CCCD số: {landlordInfo.cccd} — cấp ngày{" "}
            {landlordInfo.cccdIssueDate} tại {landlordInfo.cccdIssuePlace}
          </p>
          <p>Hộ khẩu thường trú: {landlordInfo.address}</p>
          <p>Điện thoại: {landlordInfo.phone}</p>
          <p>
            Là chủ sở hữu dãy trọ <b>{contract.house}</b> tại địa chỉ:{" "}
            {houseAddress}
          </p>
        </div>
      </div>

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

      <div className="contract-signature mt-10 grid grid-cols-2 gap-6 text-center">
        <div>
          <p className="font-bold uppercase">Bên A</p>
          <p className="text-[11px] italic">(Ký, ghi rõ họ tên)</p>
          <p className="mt-16 text-sm font-semibold">{landlordInfo.name}</p>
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
