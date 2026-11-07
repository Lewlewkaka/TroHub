import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import api from "../util/api";

import RoomDetailHeader from "../ui/RoomDetailHeader";
import RoomImageGallery from "../ui/RoomImageGallery";
import RoomQuickSpecs from "../ui/RoomQuickSpecs";
import RoomPriceCard from "../ui/RoomPriceCard";
import RoomDescription from "../ui/Room_description";
import RoomAmenities from "../ui/Amenity-info";
import BookingFormWidget from "../ui/Booking";
import BookingSuccessModal from "../ui/BookingSuccessModal";

// tinh tien
const formatPrice = (price) => {
  if (!price) return "0 đ";
  if (price >= 1000000) {
    const mil = price / 1000000;
    return Number.isInteger(mil) ? `${mil} triệu` : `${mil.toFixed(1)} triệu`;
  }
  return new Intl.NumberFormat("vi-VN").format(price) + " đ";
};

export default function Room_Info({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const bookingFormRef = useRef(null);

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showBookingSuccess, setShowBookingSuccess] = useState(false);

  // ─── FETCH DATA TỪ BE ────────────────────────────────────
  useEffect(() => {
    const fetchRoomDetail = async () => {
      setLoading(true);
      try {
        const data = await api.get(`/api/rooms/${id}`);

        // Map dữ liệu thô từ BE -> cấu trúc UI cần
        const mappedRoom = {
          id: data.id,
          name: `Phòng ${data.name} - ${data.house.name}`,
          subtitle: data.name,
          statusBadge:
            data.status === "EMPTY" ? "CÓ THỂ DỌN VÀO NGAY" : "ĐÃ CHO THUÊ",
          status: data.status.toLowerCase(), // "EMPTY" -> "empty"
          description:
            data.description?.intro || "Đang cập nhật mô tả chi tiết...",
          basePrice: data.price,
          priceDisplay: formatPrice(data.price),
          priceUnit: "tháng",
          deposit: formatPrice(data.deposit),
          estimatedTotal: formatPrice(data.price + data.deposit),
          moveInCostValue: data.price + data.deposit,
          area: data.area ? `${data.area} m²` : "Chưa rõ",
          capacity: data.capacity ? `Tối đa ${data.capacity} người` : "Chưa rõ",
          roomType: "Phòng khép kín", // BE chưa trả cái này
          supportPhone: data.landlord.phone,

          house: {
            name: data.house.name,
            address: data.house.address,
          },

          // Map ảnh từ BE, thêm caption tự động
          images: data.images.map((img, index) => ({
            id: img.id,
            url: img.url,
            caption: `Hình ảnh phòng ${index + 1}`,
          })),

          // Lấy rules từ description (nếu m lưu features trong JSONB) hoặc tạo mảng mặc định
          rules: data.description?.features || [
            `Giá thuê: ${formatPrice(data.price)}/tháng`,
            `Tiền cọc: ${formatPrice(data.deposit)}`,
            `Điện, nước tính theo giá nhà nước`,
          ],

          // Mảng tiện nghi lấy từ DB
          amenities: data.amenities || [],

          // Đánh giá (BE chưa trả về -> mặc định rỗng, ReviewBlock hiện empty state)
          reviews: data.reviews || [],
        };

        setRoom(mappedRoom);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchRoomDetail();
  }, [id]);

  // Cuộn mượt đến form đặt lịch
  const scrollToBookingForm = () => {
    if (bookingFormRef.current) {
      bookingFormRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      const phoneInput = document.getElementById("booking-phone-input");
      if (phoneInput) phoneInput.focus();
    }
  };

  // Callback khi Landlord đổi trạng thái phòng trực tiếp trên UI
  const handleStatusChange = (newStatus) => {
    setRoom((prev) => ({ ...prev, status: newStatus }));
  };

  // Chỉ tenant/khách mới thấy nút "Đặt phòng"
  const currentUser = (() => {
    if (user) return user;
    try {
      const saved = localStorage.getItem("trohub_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  })();
  const canBook =
    currentUser?.role !== "LANDLORD" && currentUser?.role !== "SUPER_ADMIN";

  // ─── RENDER LOADING / ERROR ──────────────────────────────
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
        <p className="text-sm text-neutral-500">Đang tải thông tin phòng...</p>
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl text-rose-500 mb-2 font-bold">
          Không tìm thấy phòng!
        </h2>
        <p className="text-neutral-500 mb-4">{error}</p>
        <button
          onClick={() => navigate("/rooms")}
          className="text-blue-500 underline cursor-pointer"
        >
          Quay lại danh sách phòng
        </button>
      </div>
    );
  }

  // ─── RENDER CHÍNH ────────────────────────────────────────
  return (
    <div className="space-y-6 pb-12">
      {/* 1. HEADER & KHỐI GIÁ */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        <div className="flex-1">
          <RoomDetailHeader
            user={user}
            room={room}
            onScrollToBooking={scrollToBookingForm}
            onStatusChange={handleStatusChange}
          />
        </div>

        <RoomPriceCard
          priceDisplay={room.priceDisplay}
          priceUnit={room.priceUnit}
          deposit={room.deposit}
          estimatedTotal={room.estimatedTotal}
          onBook={canBook ? () => setShowBookingSuccess(true) : undefined}
        />
      </div>

      {/* 2. ẢNH */}
      <RoomImageGallery images={room.images} roomName={room.name} />

      {/* 3. THÔNG SỐ NHANH */}
      <RoomQuickSpecs
        area={room.area}
        capacity={room.capacity}
        deposit={room.deposit}
        status={room.status}
      />

      {/* 4. NỘI DUNG CHÍNH */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          {/* Mô tả & Quy định */}
          <div className="rounded-2xl border border-gray-100 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 sm:p-6 shadow-sm">
            <RoomDescription
              description={{
                intro: room.description,
                features: room.rules,
              }}
            />
          </div>

          {/* Tiện nghi - DÙNG DATA TỪ BE THAY VÌ MOCK */}
          <div className="rounded-2xl border border-gray-100 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 sm:p-6 shadow-sm">
            <RoomAmenities
              amenities={room.amenities}
              moveInCost={room.moveInCostValue}
              reviews={room.reviews}
            />
          </div>
        </div>

        {/* Cột phải: Form Đặt Lịch */}
        <div
          ref={bookingFormRef}
          className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24"
        >
          <BookingFormWidget
            roomName={room.name}
            supportPhone={room.supportPhone}
            onSubmitSuccess={(data) => {
              console.log("Gửi lịch hẹn xem phòng:", data);
              setShowBookingSuccess(true);
            }}
          />
        </div>
      </div>

      {/* Modal đặt phòng thành công */}
      <BookingSuccessModal
        open={showBookingSuccess}
        onClose={() => setShowBookingSuccess(false)}
        roomName={room.name}
        priceDisplay={room.priceDisplay}
      />
    </div>
  );
}
