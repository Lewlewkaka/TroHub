export const getBankCode = (bankName = "") => {
  const name = bankName.toLowerCase();
  if (name.includes("mbbank")) return "MB";
  if (name.includes("vietcombank")) return "VCB";
  if (name.includes("techcombank")) return "TCB";
  return "MB";
};

export const buildVietQrUrl = ({ bankName, bankAccount, bankOwner }) => {
  const bankCode = getBankCode(bankName);
  const account = bankAccount.replace(/\s+/g, "");
  return `https://img.vietqr.io/image/${bankCode}-${account}-compact2.png?amount=0&addInfo=Tien%20phong%20TroHub&accountName=${encodeURIComponent(
    bankOwner,
  )}`;
};
