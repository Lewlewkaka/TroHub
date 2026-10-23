import React, { useState, useRef } from "react";
import { useParams } from "react-router-dom";
import RoomDetailHeader from "../ui/RoomDetailHeader";
import RoomImageGallery from "../ui/RoomImageGallery";
import RoomQuickSpecs from "../ui/RoomQuickSpecs";
import RoomPriceCard from "../ui/RoomPriceCard";
import RoomDescription from "../ui/Room_description";
import RoomAmenities from "../ui/Amenity-info";
import BookingFormWidget from "../ui/Booking";

// Danh mục tiện nghi tiêu chuẩn
const MOCK_AMENITIES = [
  { id: "1", name: "Điều hoà", iconName: "wind" },
  { id: "2", name: "Nóng lạnh", iconName: "flame" },
  { id: "3", name: "Giường", iconName: "bed-double" },
  { id: "4", name: "Tủ quần áo", iconName: "shirt" },
  { id: "5", name: "Kệ bếp", iconName: "grid" },
  { id: "6", name: "Vệ sinh khép kín", iconName: "bath" },
  { id: "7", name: "Wifi", iconName: "wifi" },
  { id: "8", name: "Đệm", iconName: "bed" },
  { id: "9", name: "Máy giặt chung", iconName: "washing" },
  { id: "10", name: "Tủ bếp", iconName: "box" },
  { id: "11", name: "Ghế sofa", iconName: "sofa" },
  { id: "12", name: "Hút mùi", iconName: "fan" },
];

// Danh sách dữ liệu chi tiết phòng (đồng bộ với Tenant_FindRoom_page.jsx)
const ROOM_DETAILS_MAP = {
  1: {
    id: 1,
    name: "Phòng 101 - Nhà trọ Ninh Kiều 1",
    subtitle: "Phòng trọ cao cấp full nội thất ngay ĐH Cần Thơ",
    statusBadge: "CÓ THỂ DỌN VÀO NGAY",
    status: "available",
    description: "Phòng 101 nằm tại tầng trệt, không gian thoáng mát, đầy đủ tiện nghi cao cấp, giờ giấc tự do không chung chủ, có khóa vân tay an ninh.",
    basePrice: 2500000,
    priceDisplay: "2.5 triệu",
    priceUnit: "tháng",
    deposit: "2.5 triệu",
    estimatedTotal: "5.0 triệu",
    area: "25 m²",
    capacity: "Tối đa 2 người",
    roomType: "Phòng khép kín",
    supportPhone: "0355430074",
    house: {
      name: "Nhà trọ Ninh Kiều 1",
      address: "Hẻm 51, Đường 3/2, P. Xuân Khánh, Q. Ninh Kiều, Cần Thơ",
    },
    images: [
      { id: "img-1", url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80", caption: "Không gian phòng chính đầy đủ tiện nghi" },
      { id: "img-2", url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80", caption: "Góc học tập & làm việc tràn ngập ánh sáng" },
      { id: "img-3", url: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80", caption: "Nhà vệ sinh sạch sẽ khép kín" },
    ],
    rules: [
      "Giá thuê: 2.500.000 đồng/tháng",
      "Tiền cọc: 1 tháng tiền phòng",
      "Điện: 3.500 đồng/kWh, Nước: 20.000 đồng/khối",
      "Wifi cáp quang tốc độ cao miễn phí",
      "Giờ giấc tự do, cửa ra vào khóa vân tay 2 lớp",
      "Không nuôi thú cưng gây ồn ào",
    ],
  },
  2: {
    id: 2,
    name: "Phòng 102 - Nhà trọ Ninh Kiều 1",
    subtitle: "Studio gác lửng ban công thoáng mát, giờ giấc tự do",
    statusBadge: "CÓ THỂ DỌN VÀO NGAY",
    status: "available",
    description: "Phòng gác lửng đúc kiên cố, có ban công hóng gió, máy lạnh mới tiết kiệm điện, khu vực an ninh tuyệt đối.",
    basePrice: 2800000,
    priceDisplay: "2.8 triệu",
    priceUnit: "tháng",
    deposit: "2.8 triệu",
    estimatedTotal: "5.6 triệu",
    area: "28 m²",
    capacity: "Tối đa 3 người",
    roomType: "Gác lửng ban công",
    supportPhone: "0355430074",
    house: {
      name: "Nhà trọ Ninh Kiều 1",
      address: "Hẻm 51, Đường 3/2, P. Xuân Khánh, Q. Ninh Kiều, Cần Thơ",
    },
    images: [
      { id: "img-1", url: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1000&q=80", caption: "Gác lửng và khu vực sinh hoạt chung" },
      { id: "img-2", url: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=80", caption: "Khu vực bếp nấu ăn riêng biệt" },
      { id: "img-3", url: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1000&q=80", caption: "Ban công view thoáng mát" },
    ],
    rules: [
      "Giá thuê: 2.800.000 đồng/tháng",
      "Tiền cọc: 1 tháng tiền phòng",
      "Điện: 3.500 đồng/kWh, Nước: 20.000 đồng/khối",
      "Có máy giặt dùng chung ở sân thượng",
    ],
  },
  3: {
    id: 3,
    name: "Phòng 201 - Nhà trọ Ninh Kiều 2",
    subtitle: "Phòng trọ mới xây có máy lạnh, kệ bếp nấu ăn riêng",
    statusBadge: "ĐÃ CHO THUÊ",
    status: "occupied",
    description: "Phòng sạch sẽ, ốp gạch men toàn bộ, hệ thống đèn led hiện đại, phù hợp cho 2 người ở ổn định lâu dài.",
    basePrice: 2200000,
    priceDisplay: "2.2 triệu",
    priceUnit: "tháng",
    deposit: "2.2 triệu",
    estimatedTotal: "4.4 triệu",
    area: "20 m²",
    capacity: "Tối đa 2 người",
    roomType: "Phòng tiêu chuẩn",
    supportPhone: "0355430074",
    house: {
      name: "Nhà trọ Ninh Kiều 2",
      address: "Số 12 Ngô Quyền, P. An Cư, Q. Ninh Kiều, Cần Thơ",
    },
    images: [
      { id: "img-1", url: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80", caption: "Phòng ngủ gọn gàng ấm cúng" },
      { id: "img-2", url: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1000&q=80", caption: "Bàn làm việc và tủ quần áo" },
      { id: "img-3", url: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1000&q=80", caption: "Khu vực vệ sinh tiện nghi" },
    ],
    rules: [
      "Giá thuê: 2.200.000 đồng/tháng",
      "Tiền cọc: 2.200.000 đồng",
      "Điện: 3.800 đ/số, Nước: 25.000 đ/khối",
    ],
  },
  4: {
    id: 4,
    name: "Phòng 202 - Nhà trọ Ninh Kiều 2",
    subtitle: "Phòng đơn giá rẻ cho sinh viên, an ninh camera 24/7",
    statusBadge: "CÓ THỂ DỌN VÀO NGAY",
    status: "available",
    description: "Phòng đơn yên tĩnh, thích hợp sinh viên học tập hoặc người đi làm cần không gian nghỉ ngơi riêng tư.",
    basePrice: 1800000,
    priceDisplay: "1.8 triệu",
    priceUnit: "tháng",
    deposit: "1.8 triệu",
    estimatedTotal: "3.6 triệu",
    area: "18 m²",
    capacity: "Tối đa 1 người",
    roomType: "Phòng đơn",
    supportPhone: "0355430074",
    house: {
      name: "Nhà trọ Ninh Kiều 2",
      address: "Số 12 Ngô Quyền, P. An Cư, Q. Ninh Kiều, Cần Thơ",
    },
    images: [
      { id: "img-1", url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1000&q=80", caption: "Không gian phòng đơn ngăn nắp" },
      { id: "img-2", url: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1000&q=80", caption: "Góc cửa sổ đón ánh sáng" },
      { id: "img-3", url: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80", caption: "Phòng tắm khép kín" },
    ],
    rules: [
      "Giá thuê: 1.800.000 đ/tháng",
      "Tiền cọc: 1 tháng tiền phòng",
      "Điện: 3.800 đ/số, Nước: 25.000 đ/khối",
    ],
  },
  5: {
    id: 5,
    name: "Phòng 301 - Nhà trọ Nam Long",
    subtitle: "Căn hộ mini cao cấp full nội thất KDC Nam Long",
    statusBadge: "CÓ THỂ DỌN VÀO NGAY",
    status: "available",
    description: "Căn hộ mini thiết kế hiện đại, đầy đủ sofa, tủ lạnh, máy giặt riêng trong phòng, ban công rộng thoáng mát.",
    basePrice: 4200000,
    priceDisplay: "4.2 triệu",
    priceUnit: "tháng",
    deposit: "4.2 triệu",
    estimatedTotal: "8.4 triệu",
    area: "40 m²",
    capacity: "Tối đa 4 người",
    roomType: "Căn hộ dịch vụ",
    supportPhone: "0355430074",
    house: {
      name: "Nhà trọ Nam Long",
      address: "Đường số 3, KDC Nam Long, P. Hưng Thạnh, Q. Cái Răng, Cần Thơ",
    },
    images: [
      { id: "img-1", url: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=80", caption: "Phòng khách và không gian tổng thể" },
      { id: "img-2", url: "https://images.unsplash.com/photo-1540518614846-7ede433c4ef4?auto=format&fit=crop&w=1000&q=80", caption: "Phòng ngủ riêng biệt yên tĩnh" },
      { id: "img-3", url: "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1000&q=80", caption: "Khu vực bếp nấu ăn tiện nghi" },
    ],
    rules: [
      "Giá thuê: 4.200.000 đồng/tháng",
      "Cọc: 1 tháng tiền phòng",
      "Điện: 4.000 đ/số, Nước: 30.000 đ/khối",
    ],
  },
};

export default function Room_Info({ user }) {
  const { id } = useParams();
  const bookingFormRef = useRef(null);

  // Lấy dữ liệu chi tiết phòng từ mock map hoặc fallback phòng 1
  const initialRoom = ROOM_DETAILS_MAP[id] || {
    ...ROOM_DETAILS_MAP[1],
    id: id || 1,
    name: `Phòng ${id || "101"}`,
  };

  const [room, setRoom] = useState(initialRoom);

  // Cuộn mượt đến form đặt lịch xem phòng
  const scrollToBookingForm = () => {
    if (bookingFormRef.current) {
      bookingFormRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      const phoneInput = document.getElementById("booking-phone-input");
      if (phoneInput) phoneInput.focus();
    }
  };

  // Callback khi Landlord đổi trạng thái phòng trực tiếp trên UI
  const handleStatusChange = (newStatus) => {
    setRoom((prev) => ({
      ...prev,
      status: newStatus,
    }));
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. HEADER (Breadcrumb, Badge, Tiêu đề, Địa chỉ, Nút thao tác theo Role & Khối Giá) */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        <div className="flex-1">
          <RoomDetailHeader
            user={user}
            room={room}
            onScrollToBooking={scrollToBookingForm}
            onStatusChange={handleStatusChange}
          />
        </div>

        {/* Khối giá phòng nổi bật bên phải */}
        <RoomPriceCard
          priceDisplay={room.priceDisplay}
          priceUnit={room.priceUnit}
          deposit={room.deposit}
          estimatedTotal={room.estimatedTotal}
        />
      </div>

      {/* 2. THƯ VIỆN ẢNH NHỎ GỌN (Lưới 3 ảnh + Lightbox phóng to xem ảnh) */}
      <RoomImageGallery images={room.images} roomName={room.name} />

      {/* 3. DẢI THÔNG SỐ NHANH (Diện tích, Sức chứa, Tiền cọc, Tình trạng) */}
      <RoomQuickSpecs
        area={room.area}
        capacity={room.capacity}
        deposit={room.deposit}
        status={room.status}
      />

      {/* 4. KHỐI NỘI DUNG CHÍNH (Cột trái = Chi tiết & Tiện nghi, Cột phải = Form đặt lịch) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* === CỘT TRÁI === */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          {/* Thông tin phòng & quy định */}
          <div className="rounded-2xl border border-gray-100 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 sm:p-6 shadow-sm">
            <RoomDescription
              description={{
                intro: room.description,
                features: room.rules,
              }}
            />
          </div>

          {/* Tiện nghi phòng */}
          <div className="rounded-2xl border border-gray-100 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 sm:p-6 shadow-sm">
            <RoomAmenities amenities={MOCK_AMENITIES} />
          </div>
        </div>

        {/* === CỘT PHẢI (Sticky Form Đặt Lịch Xem Phòng) === */}
        <div ref={bookingFormRef} className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24">
          <BookingFormWidget
            roomName={room.name}
            supportPhone={room.supportPhone}
            onSubmitSuccess={(data) => console.log("Gửi lịch hẹn xem phòng:", data)}
          />
        </div>
      </div>
    </div>
  );
}
