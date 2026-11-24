import React, { useState } from "react";
import BookingFormFields from "./booking/BookingFormFields";
import BookingSuccessState from "./booking/BookingSuccessState";
import BookingSupportFooter from "./booking/BookingSupportFooter";
import api from "../util/api";

export default function BookingFormWidget({
  roomId = "",
  roomName = "Phòng 203",
  supportPhone = "0355430074",
  onSubmitSuccess,
}) {
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    note: `Tôi muốn xem ${roomName}.`,
    agreed: true,
  });
  const [phoneError, setPhoneError] = useState("");
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (field === "phone" && phoneError) setPhoneError("");
  };

  const handleSubmitViewing = async (e) => {
    e.preventDefault();
    if (!formData.phone.trim()) {
      setPhoneError("Vui lòng nhập số điện thoại dùng trên Zalo.");
      document.getElementById("booking-phone-input")?.focus();
      return;
    }
    setFormLoading(true);

    try {
      const data = await api.post(`/api/rooms/${roomId}/viewing-request`, {
        fullName: formData.fullName,
        phone: formData.phone,
        note: formData.note,
      });

      setFormSubmitted(true);
      if (onSubmitSuccess) onSubmitSuccess(data);
    } catch (err) {
      alert(err.message || "Gửi yêu cầu thất bại, vui lòng thử lại!");
    } finally {
      setFormLoading(false);
    }
  };

  const handleReset = () => {
    setFormSubmitted(false);
    setFormData((prev) => ({ ...prev, fullName: "", phone: "" }));
    setPhoneError("");
  };

  return (
    <div className="rounded-md border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-7 shadow-lg dark:shadow-none space-y-5">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
          Bạn muốn ghé xem {roomName}?
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
          Bạn để lại số điện thoại đang dùng trên Zalo. Chủ trọ sẽ nhận được
          thông báo và liên hệ để cùng bạn chọn giờ xem phù hợp.
        </p>
      </div>

      {formSubmitted ? (
        <BookingSuccessState
          fullName={formData.fullName}
          phone={formData.phone}
          onReset={handleReset}
        />
      ) : (
        <BookingFormFields
          formData={formData}
          phoneError={phoneError}
          formLoading={formLoading}
          onChange={handleChange}
          onSubmit={handleSubmitViewing}
        />
      )}

      <BookingSupportFooter supportPhone={supportPhone} />
    </div>
  );
}
