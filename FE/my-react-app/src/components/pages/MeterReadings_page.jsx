import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MeterPageHeader from "../ui/meter/MeterPageHeader";
import MeterToolbar from "../ui/meter/MeterToolbar";
import MeterStats from "../ui/meter/MeterStats";
import MeterFilterBar from "../ui/meter/MeterFilterBar";
import MeterTable from "../ui/meter/MeterTable";
import MeterInvoiceModal from "../ui/meter/MeterInvoiceModal";
import MeterStatusBanner from "../ui/meter/MeterStatusBanner";
import MeterInvoiceResult from "../ui/meter/MeterInvoiceResult";
import MeterPlaceholder from "../ui/meter/MeterPlaceholder";
import api from "../util/api";

const currentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

const monthLabel = (value) => {
  const [year, month] = String(value || "").split("-");
  return `${month}/${year}`;
};

const nextMonthOf = (value) => {
  const [year, month] = String(value || "").split("-").map(Number);
  if (!year || !month) return value;
  return month === 12
    ? `${year + 1}-01`
    : `${year}-${String(month + 1).padStart(2, "0")}`;
};

const isElectricUnit = (unit) => String(unit || "").toLowerCase() === "kwh";

const isFilled = (value) => value !== null && value !== undefined && value !== "";

const isRecorded = (row) =>
  isFilled(row.newValue) && Number(row.newValue) >= row.oldValue;

const isRowLocked = (row) => Boolean(row.locked ?? row.hasInvoice);

export default function MeterReadingsPage({ initialType = "electricity" }) {
  const [meterType, setMeterType] = useState(initialType);
  const [billingMonth, setBillingMonth] = useState(currentMonth());
  const [data, setData] = useState({
    billingMonth: "",
    nextBillingMonth: "",
    houses: [],
    rows: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState(null);
  const [selectedHouse, setSelectedHouse] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const savedValuesRef = useRef(new Map());

  const loadReadings = useCallback(async (month) => {
    const payload = await api.get(`/meter-reading?billing_month=${month}`);
    savedValuesRef.current = new Map(
      payload.rows.map((row) => [row.id, row.newValue]),
    );
    setData(payload);
    setError("");
  }, []);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    loadReadings(billingMonth)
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
  }, [billingMonth, loadReadings]);

  const handleChangeMonth = (value) => {
    if (!value) return;
    setLoading(true);
    setNotice("");
    setResult(null);
    setBillingMonth(value);
  };

  const handleInputChange = (id, value) => {
    setData((prev) => ({
      ...prev,
      rows: prev.rows.map((row) =>
        row.id === id
          ? { ...row, newValue: value === "" ? null : Number(value) }
          : row,
      ),
    }));
  };

  const activeRows = useMemo(
    () =>
      (data.rows || []).filter((row) =>
        meterType === "electricity"
          ? isElectricUnit(row.unit)
          : !isElectricUnit(row.unit),
      ),
    [data.rows, meterType],
  );

  const displayRecords = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();

    return activeRows
      .filter((row) => {
        const matchesHouse =
          selectedHouse === "all" || row.houseId === selectedHouse;
        const matchesSearch =
          row.roomName.toLowerCase().includes(keyword) ||
          (row.tenantName || "").toLowerCase().includes(keyword);
        const recorded = isRecorded(row);
        const matchesStatus =
          statusFilter === "all" ||
          (statusFilter === "recorded" && recorded) ||
          (statusFilter === "unrecorded" && !recorded);
        return matchesHouse && matchesSearch && matchesStatus;
      })
      .map((row) => {
        const filled = isFilled(row.newValue);
        const invalid = filled && Number(row.newValue) < row.oldValue;
        const recorded = filled && !invalid;
        const consumption = recorded ? Number(row.newValue) - row.oldValue : 0;

        return {
          id: row.id,
          room: row.roomName,
          house: row.houseName,
          tenant: row.tenantName || "Chưa có khách thuê",
          oldVal: row.oldValue,
          newVal: filled ? row.newValue : "",
          price: row.price,
          isInvalid: invalid,
          isRecorded: recorded,
          locked: isRowLocked(row),
          nextInvoiceStatus: row.nextInvoiceStatus || null,
          consumption,
          amount: consumption * row.price,
        };
      });
  }, [activeRows, selectedHouse, searchTerm, statusFilter]);

  const totalRooms = activeRows.length;
  const recordedRows = activeRows.filter(isRecorded);
  const totalRecorded = recordedRows.length;
  const totalConsumption = recordedRows.reduce(
    (sum, row) => sum + (Number(row.newValue) - row.oldValue),
    0,
  );
  const totalMoney = recordedRows.reduce(
    (sum, row) => sum + (Number(row.newValue) - row.oldValue) * row.price,
    0,
  );
  const progressPercent = totalRooms
    ? Math.round((totalRecorded / totalRooms) * 100)
    : 0;
  const invoiceMonth = data.nextBillingMonth || nextMonthOf(billingMonth);
  const invoiceMonthLabel = monthLabel(invoiceMonth);
  const invoiceRoomCount = new Set(
    (data.rows || [])
      .filter((row) => !isRowLocked(row) && isRecorded(row))
      .map((row) => row.roomId),
  ).size;
  const displayedPrice = activeRows[0]?.price || 0;
  const unitLabel =
    activeRows[0]?.unit || (meterType === "electricity" ? "kWh" : "m3");

  const handleSaveAll = async () => {
    const items = (data.rows || [])
      .filter((row) => !isRowLocked(row) && isFilled(row.newValue))
      .map((row) => ({
        roomId: row.roomId,
        serviceId: row.serviceId,
        oldValue: row.oldValue,
        newValue: Number(row.newValue),
      }));

    if (items.length === 0) {
      setError("Chưa nhập chỉ số mới nào");
      return;
    }

    if (items.some((item) => item.newValue < item.oldValue)) {
      setError("Có chỉ số mới nhỏ hơn chỉ số cũ, kiểm tra lại dòng màu đỏ");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await api.put("/meter-reading", {
        billingMonth,
        items,
      });
      const updatedNote =
        response.updatedInvoices > 0
          ? ` · đã tự cập nhật ${response.updatedInvoices} hóa đơn tháng ${invoiceMonthLabel} chưa thu`
          : "";
      setNotice(
        `Đã lưu ${response.saved} chỉ số tháng ${monthLabel(billingMonth)}${updatedNote}`,
      );
      await loadReadings(billingMonth);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateInvoices = () => {
    const hasUnsaved = (data.rows || []).some(
      (row) =>
        (row.newValue ?? null) !== (savedValuesRef.current.get(row.id) ?? null),
    );
    if (hasUnsaved) {
      setError("Vui lòng lưu chỉ số trước khi lập hoá đơn");
      return;
    }
    if (invoiceRoomCount === 0) {
      setError(
        `Chưa có phòng nào được ghi chỉ số tháng ${monthLabel(billingMonth)}, chưa thể lập hóa đơn tháng ${invoiceMonthLabel}`,
      );
      return;
    }
    setError("");
    setIsInvoiceModalOpen(true);
  };

  const handleConfirmInvoices = async () => {
    setCreating(true);
    setError("");
    try {
      const response = await api.post("/invoice/generate-all", {
        billingMonth: invoiceMonth,
      });
      setResult(response);
      setIsInvoiceModalOpen(false);
      await loadReadings(billingMonth);
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <MeterPageHeader
        isElec={meterType === "electricity"}
        billingMonth={billingMonth}
        invoiceMonth={invoiceMonth}
        onSaveAll={handleSaveAll}
        onCreateInvoices={handleCreateInvoices}
        saving={saving}
      />

      <MeterToolbar
        meterType={meterType}
        onChangeMeterType={setMeterType}
        billingMonth={billingMonth}
        onChangeBillingMonth={handleChangeMonth}
      />

      {error && <MeterStatusBanner variant="error">{error}</MeterStatusBanner>}

      {notice && (
        <MeterStatusBanner variant="success">{notice}</MeterStatusBanner>
      )}

      <MeterInvoiceResult result={result} />

      {loading ? (
        <MeterPlaceholder loading>
          Đang tải chỉ số tháng {monthLabel(billingMonth)}...
        </MeterPlaceholder>
      ) : (
        <>
          <MeterStats
            isElec={meterType === "electricity"}
            totalRecorded={totalRecorded}
            totalRooms={totalRooms}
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
            houses={data.houses || []}
          />

          {displayRecords.length === 0 ? (
            <MeterPlaceholder>
              Không có phòng nào cần ghi chỉ số trong tháng này.
            </MeterPlaceholder>
          ) : (
            <MeterTable
              records={displayRecords}
              unitLabel={unitLabel}
              invoiceMonthLabel={invoiceMonthLabel}
              onInputChange={handleInputChange}
            />
          )}
        </>
      )}

      <MeterInvoiceModal
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        onConfirm={handleConfirmInvoices}
        invoiceCount={invoiceRoomCount}
        billingMonth={billingMonth}
        invoiceMonth={invoiceMonth}
        defaultPrice={displayedPrice}
        unitLabel={unitLabel}
        submitting={creating}
      />
    </div>
  );
}
