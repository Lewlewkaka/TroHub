import React, { useState } from "react";
import MeterPageHeader from "../ui/meter/MeterPageHeader";
import MeterToolbar from "../ui/meter/MeterToolbar";
import MeterStats from "../ui/meter/MeterStats";
import MeterFilterBar from "../ui/meter/MeterFilterBar";
import MeterTable from "../ui/meter/MeterTable";
import MeterInvoiceModal from "../ui/meter/MeterInvoiceModal";

const MOCK_READINGS = [
  { id: 1, house: "Ninh Kiều 1", room: "P.101", tenant: "Nguyễn Văn Mười", oldElec: 1240, newElec: 1315, oldWater: 85, newWater: 92, elecPrice: 3500, waterPrice: 25000, recorded: true },
  { id: 2, house: "Ninh Kiều 1", room: "P.102", tenant: "Nguyễn Kiều Anh", oldElec: 980, newElec: 1045, oldWater: 62, newWater: 68, elecPrice: 3500, waterPrice: 25000, recorded: true },
  { id: 3, house: "Ninh Kiều 1", room: "P.103", tenant: "Nguyễn Văn Anh Ba", oldElec: 1540, newElec: "", oldWater: 110, newWater: "", elecPrice: 3500, waterPrice: 25000, recorded: false },
  { id: 4, house: "Ninh Kiều 1", room: "P.201", tenant: "Lâm Văn Hùng", oldElec: 2100, newElec: 2190, oldWater: 145, newWater: 153, elecPrice: 3500, waterPrice: 25000, recorded: true },
  { id: 5, house: "Ninh Kiều 1", room: "P.202", tenant: "Phòng Trống", oldElec: 450, newElec: 450, oldWater: 30, newWater: 30, elecPrice: 3500, waterPrice: 25000, recorded: true },
  { id: 6, house: "Ninh Kiều 2", room: "P.101", tenant: "Phòng Trống", oldElec: 320, newElec: "", oldWater: 22, newWater: "", elecPrice: 3500, waterPrice: 25000, recorded: false },
  { id: 7, house: "Ninh Kiều 2", room: "P.102", tenant: "Trần Thị Mai", oldElec: 1670, newElec: 1750, oldWater: 95, newWater: 102, elecPrice: 3500, waterPrice: 25000, recorded: true },
  { id: 8, house: "Ninh Kiều 2", room: "P.201", tenant: "Lê Minh Trí", oldElec: 890, newElec: "", oldWater: 58, newWater: "", elecPrice: 3500, waterPrice: 25000, recorded: false },
  { id: 9, house: "Nam Long", room: "P.101", tenant: "Võ Hoàng Yến", oldElec: 1340, newElec: 1420, oldWater: 88, newWater: 96, elecPrice: 3500, waterPrice: 25000, recorded: true },
  { id: 10, house: "Nam Long", room: "P.201", tenant: "Lâm Gia Huy", oldElec: 1780, newElec: "", oldWater: 120, newWater: "", elecPrice: 3500, waterPrice: 25000, recorded: false },
];

export default function MeterReadingsPage({ initialType = "electricity" }) {
  const [meterType, setMeterType] = useState(initialType);
  const [records, setRecords] = useState(MOCK_READINGS);
  const [selectedHouse, setSelectedHouse] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [billingMonth, setBillingMonth] = useState("2026-08");

  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [invoiceCount, setInvoiceCount] = useState(0);

  const isElec = meterType === "electricity";
  const unitLabel = isElec ? "kWh" : "m³";
  const defaultPrice = isElec ? 3500 : 25000;

  const handleInputChange = (id, value) => {
    const numVal = value === "" ? "" : Number(value);
    setRecords((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          if (isElec) {
            return {
              ...item,
              newElec: numVal,
              recorded: numVal !== "" && numVal >= item.oldElec,
            };
          } else {
            return {
              ...item,
              newWater: numVal,
              recorded: numVal !== "" && numVal >= item.oldWater,
            };
          }
        }
        return item;
      })
    );
  };

  const handleSaveAll = () => {
    alert("Đã lưu toàn bộ chỉ số điện nước của tháng " + billingMonth);
  };

  const handleCreateInvoices = () => {
    const recordedCount = records.filter((r) =>
      isElec ? r.newElec !== "" && r.newElec >= r.oldElec : r.newWater !== "" && r.newWater >= r.oldWater
    ).length;
    setInvoiceCount(recordedCount);
    setIsInvoiceModalOpen(true);
  };

  const handleConfirmInvoices = () => {
    alert(`Đã tạo thành công hóa đơn cho ${invoiceCount} phòng!`);
    setIsInvoiceModalOpen(false);
  };

  const filteredRecords = records.filter((item) => {
    const matchesHouse = selectedHouse === "all" || item.house === selectedHouse;
    const matchesSearch =
      item.room.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.tenant.toLowerCase().includes(searchTerm.toLowerCase());

    const isDone = isElec
      ? item.newElec !== "" && item.newElec >= item.oldElec
      : item.newWater !== "" && item.newWater >= item.oldWater;

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "recorded" && isDone) ||
      (statusFilter === "unrecorded" && !isDone);

    return matchesHouse && matchesSearch && matchesStatus;
  });

  const displayRecords = filteredRecords.map((item) => {
    const oldVal = isElec ? item.oldElec : item.oldWater;
    const newVal = isElec ? item.newElec : item.newWater;
    const price = isElec ? item.elecPrice : item.waterPrice;

    const isInvalid = newVal !== "" && Number(newVal) < oldVal;
    const consumption = newVal !== "" && !isInvalid ? Number(newVal) - oldVal : 0;
    const amount = consumption * price;
    const isRecorded = newVal !== "" && !isInvalid;

    return { ...item, oldVal, newVal, price, isInvalid, consumption, amount, isRecorded };
  });

  const totalRecorded = records.filter((r) =>
    isElec ? r.newElec !== "" && r.newElec >= r.oldElec : r.newWater !== "" && r.newWater >= r.oldWater
  ).length;

  const totalConsumption = records.reduce((acc, curr) => {
    const oldVal = isElec ? curr.oldElec : curr.oldWater;
    const newVal = isElec ? curr.newElec : curr.newWater;
    if (newVal !== "" && newVal >= oldVal) {
      return acc + (newVal - oldVal);
    }
    return acc;
  }, 0);

  const totalMoney = totalConsumption * defaultPrice;
  const progressPercent = Math.round((totalRecorded / records.length) * 100);

  return (
    <div className="space-y-6">
      <MeterPageHeader
        isElec={isElec}
        billingMonth={billingMonth}
        onSaveAll={handleSaveAll}
        onCreateInvoices={handleCreateInvoices}
      />

      <MeterToolbar
        meterType={meterType}
        onChangeMeterType={setMeterType}
        billingMonth={billingMonth}
        onChangeBillingMonth={setBillingMonth}
      />

      <MeterStats
        isElec={isElec}
        totalRecorded={totalRecorded}
        totalRooms={records.length}
        progressPercent={progressPercent}
        totalConsumption={totalConsumption}
        totalMoney={totalMoney}
        unitLabel={unitLabel}
      />

      <MeterFilterBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedHouse={selectedHouse}
        onHouseChange={setSelectedHouse}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
      />

      <MeterTable
        records={displayRecords}
        unitLabel={unitLabel}
        onInputChange={handleInputChange}
      />

      <MeterInvoiceModal
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        onConfirm={handleConfirmInvoices}
        invoiceCount={invoiceCount}
        billingMonth={billingMonth}
        defaultPrice={defaultPrice}
        unitLabel={unitLabel}
      />
    </div>
  );
}
