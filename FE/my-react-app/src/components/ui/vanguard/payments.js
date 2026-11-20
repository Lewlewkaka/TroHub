export const RISK_LEVELS = {
  SAFE: { label: "An toàn", variant: "success", color: "#98c379" },
  WARNING: { label: "Cảnh báo", variant: "warning", color: "#e5c07b" },
  CRITICAL: { label: "Nguy hiểm", variant: "danger", color: "#e06c75" },
};

export const PAYMENT_STATUS = {
  PENDING: { label: "Chờ duyệt", variant: "neutral" },
  APPROVED: { label: "Đã duyệt", variant: "success" },
  REJECTED: { label: "Đã từ chối", variant: "danger" },
};

export const PAYMENT_METHODS = {
  BANK_TRANSFER: "Chuyển khoản",
  CASH: "Tiền mặt",
};

export function getRiskLevel(score) {
  if (score >= 70) return "CRITICAL";
  if (score >= 30) return "WARNING";
  return "SAFE";
}

export const INITIAL_PAYMENTS = [
  {
    id: "PMT-4821",
    tenant: "Nguyễn Văn An",
    room: "P.302",
    house: "Khu Ninh Kiều 1",
    amount: 12000000,
    invoiceTotal: 3500000,
    method: "BANK_TRANSFER",
    hasProof: true,
    invoiceStatus: "UNPAID",
    paidAt: "20/11/2026 14:32",
    riskScore: 80,
    status: "PENDING",
    reasons: [
      {
        rule: "Chứng từ trùng lặp",
        points: 60,
        detail:
          "Ảnh bill trùng với giao dịch PMT-4602 ngày 05/11/2026 của phòng P.108.",
      },
      {
        rule: "Tài khoản mới",
        points: 20,
        detail:
          "Tài khoản tạo 2 ngày trước nhưng chuyển 12.000.000đ, vượt ngưỡng 5.000.000đ.",
      },
    ],
  },
  {
    id: "PMT-4818",
    tenant: "Trần Thị Bích",
    room: "P.105",
    house: "Khu Ninh Kiều 2",
    amount: 9000000,
    invoiceTotal: 2800000,
    method: "BANK_TRANSFER",
    hasProof: false,
    invoiceStatus: "PAID",
    paidAt: "20/11/2026 11:08",
    riskScore: 100,
    status: "PENDING",
    reasons: [
      {
        rule: "Số tiền bất thường",
        points: 50,
        detail: "9.000.000đ gấp 3,2 lần hóa đơn 2.800.000đ.",
      },
      {
        rule: "Spam giao dịch",
        points: 30,
        detail: "3 giao dịch cho cùng hóa đơn trong vòng 2 phút.",
      },
      {
        rule: "Tài khoản mới",
        points: 20,
        detail: "Tài khoản tạo 1 ngày trước, giao dịch giá trị lớn.",
      },
    ],
  },
  {
    id: "PMT-4815",
    tenant: "Lê Minh Khoa",
    room: "P.201",
    house: "Khu Bình Thủy",
    amount: 3500000,
    invoiceTotal: 3500000,
    method: "BANK_TRANSFER",
    hasProof: false,
    invoiceStatus: "UNPAID",
    paidAt: "19/11/2026 20:45",
    riskScore: 60,
    status: "PENDING",
    reasons: [
      {
        rule: "Thiếu chứng từ",
        points: 40,
        detail: "Chuyển khoản nhưng không đính kèm ảnh bill.",
      },
      {
        rule: "Lịch sử trễ hạn",
        points: 20,
        detail: "Hóa đơn đã ở trạng thái UNPAID quá 18 ngày.",
      },
    ],
  },
  {
    id: "PMT-4812",
    tenant: "Phạm Thu Hà",
    room: "P.108",
    house: "Khu Ninh Kiều 1",
    amount: 4200000,
    invoiceTotal: 4200000,
    method: "BANK_TRANSFER",
    hasProof: true,
    invoiceStatus: "PAID",
    paidAt: "19/11/2026 16:20",
    riskScore: 40,
    status: "PENDING",
    reasons: [
      {
        rule: "Hóa đơn đã tất toán",
        points: 40,
        detail:
          "Hóa đơn đã ở trạng thái PAID nhưng vẫn nhận thêm một giao dịch mới.",
      },
    ],
  },
  {
    id: "PMT-4809",
    tenant: "Đặng Thị Lan",
    room: "P.112",
    house: "Khu Ninh Kiều 2",
    amount: 3100000,
    invoiceTotal: 3100000,
    method: "BANK_TRANSFER",
    hasProof: true,
    invoiceStatus: "UNPAID",
    paidAt: "18/11/2026 09:12",
    riskScore: 30,
    status: "PENDING",
    reasons: [
      {
        rule: "Spam giao dịch",
        points: 30,
        detail: "2 giao dịch cho cùng hóa đơn trong vòng 2 phút.",
      },
    ],
  },
  {
    id: "PMT-4806",
    tenant: "Võ Hoàng Nam",
    room: "P.305",
    house: "Khu Bình Thủy",
    amount: 2900000,
    invoiceTotal: 2900000,
    method: "CASH",
    hasProof: true,
    invoiceStatus: "UNPAID",
    paidAt: "17/11/2026 18:40",
    riskScore: 0,
    status: "PENDING",
    reasons: [],
  },
  {
    id: "PMT-4801",
    tenant: "Bùi Quốc Huy",
    room: "P.207",
    house: "Khu Ninh Kiều 1",
    amount: 2600000,
    invoiceTotal: 2600000,
    method: "BANK_TRANSFER",
    hasProof: true,
    invoiceStatus: "UNPAID",
    paidAt: "16/11/2026 10:05",
    riskScore: 20,
    status: "APPROVED",
    reasons: [],
  },
];
