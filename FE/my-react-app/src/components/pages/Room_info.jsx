import React, { useState, useEffect, useRef } from "react";
import BookingFormWidget from "../ui/Booking";
import RoomAmenities from "../ui/Amenity-info";
import RoomDescription from "../ui/Room_description";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Bookmark,
  Share2,
  PhoneCall,
  MessageCircle,
  Maximize2,
  Users,
  ShieldCheck,
  Camera,
  ChevronRight,
  ChevronLeft,
  X,
  Check,
} from "lucide-react";

// Danh sách phòng tổng thể (đồng bộ với Room-manage.jsx để hỗ trợ xem chi tiết mọi phòng)
const ALL_ROOMS_SUMMARY = [
  { id: 1, house_name: "Nhà trọ Ninh Kiều 1", room_number: "P.101", price: 2500000, max_renters: 2, current_renters: 2, status: "occupied" },
  { id: 2, house_name: "Nhà trọ Ninh Kiều 1", room_number: "P.102", price: 2500000, max_renters: 2, current_renters: 0, status: "available" },
  { id: 3, house_name: "Nhà trọ Ninh Kiều 1", room_number: "P.103", price: 2400000, max_renters: 2, current_renters: 1, status: "occupied" },
  { id: 4, house_name: "Nhà trọ Ninh Kiều 1", room_number: "P.201", price: 2800000, max_renters: 3, current_renters: 3, status: "occupied" },
  { id: 5, house_name: "Nhà trọ Ninh Kiều 1", room_number: "P.202", price: 2800000, max_renters: 3, current_renters: 0, status: "available" },
  { id: 6, house_name: "Nhà trọ Ninh Kiều 1", room_number: "P.203", price: 2700000, max_renters: 2, current_renters: 0, status: "available" },
  { id: 7, house_name: "Nhà trọ Ninh Kiều 1", room_number: "P.301", price: 3000000, max_renters: 4, current_renters: 4, status: "occupied" },
  { id: 8, house_name: "Nhà trọ Ninh Kiều 2", room_number: "P.101", price: 2200000, max_renters: 2, current_renters: 0, status: "available" },
  { id: 9, house_name: "Nhà trọ Ninh Kiều 2", room_number: "P.102", price: 2200000, max_renters: 2, current_renters: 2, status: "occupied" },
  { id: 10, house_name: "Nhà trọ Ninh Kiều 2", room_number: "P.103", price: 2300000, max_renters: 2, current_renters: 0, status: "maintenance" },
  { id: 11, house_name: "Nhà trọ Ninh Kiều 2", room_number: "P.201", price: 2600000, max_renters: 3, current_renters: 2, status: "occupied" },
  { id: 12, house_name: "Nhà trọ Ninh Kiều 2", room_number: "P.202", price: 2600000, max_renters: 3, current_renters: 0, status: "available" },
  { id: 13, house_name: "Nhà trọ Ninh Kiều 2", room_number: "P.203", price: 2600000, max_renters: 3, current_renters: 3, status: "occupied" },
  { id: 14, house_name: "Nhà trọ Ninh Kiều 2", room_number: "P.301", price: 2900000, max_renters: 4, current_renters: 0, status: "available" },
  { id: 15, house_name: "Nhà trọ Nam Long", room_number: "P.101", price: 3200000, max_renters: 2, current_renters: 2, status: "occupied" },
  { id: 16, house_name: "Nhà trọ Nam Long", room_number: "P.102", price: 3200000, max_renters: 2, current_renters: 0, status: "available" },
  { id: 17, house_name: "Nhà trọ Nam Long", room_number: "P.201", price: 3500000, max_renters: 3, current_renters: 3, status: "occupied" },
  { id: 18, house_name: "Nhà trọ Nam Long", room_number: "P.202", price: 3500000, max_renters: 3, current_renters: 1, status: "occupied" },
  { id: 19, house_name: "Nhà trọ Nam Long", room_number: "P.301", price: 4000000, max_renters: 4, current_renters: 0, status: "maintenance" },
  { id: 20, house_name: "Nhà trọ Nam Long", room_number: "P.302", price: 4000000, max_renters: 4, current_renters: 0, status: "available" },
];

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

// demo data theo mẫu của người dùng cung cấp và mở rộng chi tiết theo hình ảnh thực tế
const mock_rooms_api_response = [
  {
    id: "room-uuid-1",
    name: "Phòng 203",
    subtitle: "Mô hình giường riêng, đầy đủ tiện nghi, phù hợp nữ",
    statusBadge: "CÓ THỂ DỌN VÀO NGAY",
    status: "available",
    description: "Phòng 203 thuộc mô hình thuê theo giường, phù hợp với các bạn muốn ở ghép nhưng vẫn có không gian ngủ riêng tư.",
    basePrice: 5300000,
    priceDisplay: "5.3 triệu",
    priceUnit: "tháng",
    deposit: "5.3 triệu",
    estimatedTotal: "10.6 triệu",
    area: "30 m²",
    capacity: "Tối đa 1 người",
    roomType: "Homestay",
    building: "Toà nhà 29 Xã Đàn",
    floor: "Tầng 2",
    supportPhone: "0355430074",
    house: {
      id: "house-uuid-1",
      name: "Trọ cao cấp Kim Liên",
      address: "Phường Kim Liên, Thành phố Hà Nội",
    },
    images: [
      {
        id: "img-1",
        url: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1400&q=80",
        caption: "Không gian phòng tổng thể với hệ thống giường riêng biệt",
      },
      {
        id: "img-2",
        url: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1000&q=80",
        caption: "Khoang giường gỗ tự nhiên, thiết kế kín đáo, ấm cúng",
      },
      {
        id: "img-3",
        url: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=80",
        caption: "Góc bàn học, bàn ăn uống và khu sinh hoạt chung thoáng mát",
      },
      {
        id: "img-4",
        url: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1000&q=80",
        caption: "Nệm cao su êm ái, trang bị đèn hắt và ổ cắm từng giường",
      },
      {
        id: "img-5",
        url: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1000&q=80",
        caption: "Nhà vệ sinh khép kín sạch sẽ với bình nóng lạnh, lavabo hiện đại",
      },
    ],
    rules: [
      "Giá thuê: 2.000.000 đồng/giường/tháng",
      "Các giường được thiết kế dạng khoang riêng, bố trí thành 2 tầng, có vách ngăn bao quanh giúp tách biệt từng vị trí ngủ",
      "Mỗi giường có đệm, ổ cắm điện, hệ kệ/tủ để đồ ngay đầu giường; một số vị trí có quạt riêng và đèn hắt, thuận tiện sinh hoạt",
      "Không gian phòng được bố trí nhiều giường nhưng lối đi giữa các khu vực vẫn khá thoáng",
      "Có khu vực bàn ghế riêng để ngồi ăn uống, học tập hoặc làm việc",
      "Phòng có điều hòa, tủ lạnh và khu bếp riêng với tủ bếp, bồn rửa, hút mùi, thuận tiện nấu ăn",
      "Nhà vệ sinh khép kín, có bình nóng lạnh, lavabo, gương và vòi tắm",
      "Tòa nhà có thang máy, khóa cửa vân tay và máy giặt dùng chung",
      "Điện: 4.000 đồng/số",
      "Nước: 35.000 đồng/m3",
    ],
    amenities: [
      { id: "dieu_hoa", name: "Điều hoà", icon: "ac" },
      { id: "nong_lanh", name: "Nóng lạnh", icon: "heater" },
      { id: "giuong", name: "Giường", icon: "bed" },
      { id: "tu_quan_ao", name: "Tủ quần áo", icon: "wardrobe" },
      { id: "ke_bep", name: "Kệ bếp", icon: "kitchen_shelf" },
      { id: "ve_sinh_khep_kin", name: "Vệ sinh khép kín", icon: "bath" },
      { id: "wifi", name: "Wifi", icon: "wifi" },
      { id: "dem", name: "Đệm", icon: "mattress" },
      { id: "may_giat_chung", name: "Máy giặt chung", icon: "washing" },
      { id: "tu_bep", name: "Tủ bếp", icon: "kitchen_cabinet" },
      { id: "ghe_sofa", name: "Ghế sofa", icon: "sofa" },
      { id: "hut_mui", name: "Hút mùi", icon: "exhaust" },
    ],
  },
];


export default function Room_Info() {
  const { id } = useParams();
  const navigate = useNavigate();
  const bookingFormRef = useRef(null);

  // Tìm thông tin phòng theo id hoặc mặc định lấy phòng mẫu
  const baseRoom = mock_rooms_api_response[0];
  const summaryRoom = ALL_ROOMS_SUMMARY.find((r) => String(r.id) === String(id));

  const room = {
    ...baseRoom,
    ...(summaryRoom
      ? {
          name: summaryRoom.room_number.startsWith("P.")
            ? `Phòng ${summaryRoom.room_number.replace("P.", "")}`
            : summaryRoom.room_number,
          house: {
            ...baseRoom.house,
            name: summaryRoom.house_name,
          },
          basePrice: summaryRoom.price,
          priceDisplay: `${(summaryRoom.price / 1000000).toFixed(1)} triệu`,
          deposit: `${(summaryRoom.price / 1000000).toFixed(1)} triệu`,
          estimatedTotal: `${((summaryRoom.price * 2) / 1000000).toFixed(1)} triệu`,
          capacity: `Tối đa ${summaryRoom.max_renters} người`,
        }
      : {}),
  };

  // State tương tác người dùng
  const [isSaved, setIsSaved] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);


  // Phím tắt bàn phím cho Lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") {
        setActivePhotoIdx((prev) => (prev === room.images.length - 1 ? 0 : prev + 1));
      }
      if (e.key === "ArrowLeft") {
        setActivePhotoIdx((prev) => (prev === 0 ? room.images.length - 1 : prev - 1));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, room.images.length]);

  // Cuộn mượt đến form đặt lịch xem
  const scrollToBookingForm = () => {
    if (bookingFormRef.current) {
      bookingFormRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      const phoneInput = document.getElementById("booking-phone-input");
      if (phoneInput) phoneInput.focus();
    }
  };

  // Chia sẻ liên kết
  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
      } else {
        alert("Đã sao chép liên kết phòng!");
      }
    } catch {
      alert("Đã sao chép liên kết phòng!");
    }
  };


  return (
    <div className="space-y-6 pb-12">
      {/* 1. THANH ĐIỀU HƯỚNG BREADCRUMB & NÚT QUAY LẠI */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
          <button
            type="button"
            onClick={() => navigate("/rooms")}
            className="inline-flex items-center gap-1.5 font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            <span>Quản lý phòng</span>
          </button>
          <span>/</span>
          <span className="truncate max-w-[150px] sm:max-w-xs">{room.house.name}</span>
          <span>/</span>
          <span className="font-semibold text-gray-800 dark:text-gray-200">{room.name}</span>
        </div>

        <button
          type="button"
          onClick={() => navigate("/rooms")}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/60 transition shadow-sm cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Về danh sách</span>
        </button>
      </div>

      {/* 2. KHỐI TIÊU ĐỀ PHÒNG + CÁC NÚT THAO TÁC + KHỐI GIÁ THUÊ */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        {/* Cột trái của Header: Badge, Tên phòng, Phụ đề, Địa chỉ, Action buttons */}
        <div className="space-y-3 flex-1">
          {/* Badge trạng thái dọn vào ngay */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800/70 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            {room.statusBadge}
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              {room.name}
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-1 font-normal">
              {room.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            <MapPin className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>{room.house.address}</span>
          </div>

          {/* Nhóm nút thao tác: Đặt lịch xem, Lưu phòng, Chia sẻ, Gọi tư vấn, Nhắn Zalo */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-2">
            <button
              type="button"
              onClick={scrollToBookingForm}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-amber-600 hover:bg-amber-700 active:scale-[0.98] shadow-md shadow-amber-600/20 transition cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              <span>Đặt lịch xem</span>
            </button>

            <button
              type="button"
              onClick={() => setIsSaved(!isSaved)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition cursor-pointer ${
                isSaved
                  ? "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-900"
                  : "bg-white dark:bg-gray-800/80 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? "fill-rose-500 text-rose-500" : ""}`} />
              <span>{isSaved ? "Đã lưu" : "Lưu phòng"}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/80 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition cursor-pointer"
            >
              {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
              <span>{copiedLink ? "Đã chép link!" : "Chia sẻ"}</span>
            </button>

            <a
              href={`tel:${room.supportPhone}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/80 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
            >
              <PhoneCall className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Gọi tư vấn</span>
            </a>

            <a
              href={`https://zalo.me/${room.supportPhone}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Nhắn Zalo</span>
            </a>
          </div>
        </div>

        {/* Cột phải của Header: Thẻ giá thuê nổi bật */}
        <div className="w-full lg:w-80 shrink-0 rounded-2xl border border-amber-200/80 dark:border-amber-900/40 bg-gradient-to-br from-amber-50/40 via-white to-orange-50/30 dark:from-gray-900 dark:via-gray-900 dark:to-amber-950/20 p-5 shadow-sm">
          <div className="text-[11px] font-bold text-gray-500 dark:text-gray-400 tracking-wider uppercase">
            Giá thuê mỗi tháng
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              {room.priceDisplay}
            </span>
            <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">
              /{room.priceUnit}
            </span>
          </div>

          <div className="mt-4 pt-3.5 border-t border-amber-100 dark:border-gray-800 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-gray-500 dark:text-gray-400 block text-[11px]">Tiền cọc</span>
              <b className="text-gray-800 dark:text-gray-200 font-semibold">{room.deposit}</b>
            </div>
            <div>
              <span className="text-gray-500 dark:text-gray-400 block text-[11px]">Dịch vụ trọn gói/dự kiến</span>
              <b className="text-gray-800 dark:text-gray-200 font-semibold">{room.estimatedTotal}</b>
            </div>
          </div>
        </div>
      </div>

      {/* 3. THƯ VIỆN ẢNH (PHOTO GALLERY) DẠNG LƯỚI & NÚT XEM TẤT CẢ */}
      <div className="relative rounded-3xl overflow-hidden border border-gray-100 dark:border-gray-800 bg-gray-100 dark:bg-gray-800 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 p-2.5">
          {/* Ảnh lớn bên trái */}
          <div
            onClick={() => {
              setActivePhotoIdx(0);
              setLightboxOpen(true);
            }}
            className="md:col-span-2 relative h-[280px] sm:h-[380px] lg:h-[460px] rounded-2xl overflow-hidden cursor-pointer group"
          >
            <img
              src={room.images[0]?.url}
              alt={room.images[0]?.caption || "Ảnh phòng chính"}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
            <div className="absolute bottom-4 left-4 text-white text-xs sm:text-sm font-medium drop-shadow-md hidden sm:block">
              {room.images[0]?.caption}
            </div>
          </div>

          {/* 2 Ảnh phụ xếp chồng bên phải */}
          <div className="flex flex-col gap-2.5 h-full">
            {/* Ảnh nhỏ trên */}
            <div
              onClick={() => {
                setActivePhotoIdx(1);
                setLightboxOpen(true);
              }}
              className="relative flex-1 min-h-[135px] sm:min-h-[185px] lg:min-h-[225px] rounded-2xl overflow-hidden cursor-pointer group"
            >
              <img
                src={room.images[1]?.url}
                alt={room.images[1]?.caption || "Ảnh phòng 2"}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              />
              <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
            </div>

            {/* Ảnh nhỏ dưới (kèm nút xem tất cả ảnh) */}
            <div
              onClick={() => {
                setActivePhotoIdx(2);
                setLightboxOpen(true);
              }}
              className="relative flex-1 min-h-[135px] sm:min-h-[185px] lg:min-h-[225px] rounded-2xl overflow-hidden cursor-pointer group"
            >
              <img
                src={room.images[2]?.url}
                alt={room.images[2]?.caption || "Ảnh phòng 3"}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />

              {/* Nút Xem tất cả ảnh */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActivePhotoIdx(0);
                  setLightboxOpen(true);
                }}
                className="absolute bottom-3 right-3 inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-900/85 hover:bg-gray-900 text-white text-xs sm:text-sm font-semibold backdrop-blur-md border border-white/20 shadow-lg transition-transform active:scale-95 cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>Xem tất cả {room.images.length} ảnh</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. DẢI THÔNG SỐ NHANH (QUICK SPECS BANNER) */}
      <div className="grid grid-cols-3 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 sm:p-5 shadow-sm divide-x divide-gray-100 dark:divide-gray-800">
        <div className="flex items-center gap-3 sm:gap-4 pl-1 sm:pl-3">
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
            <Maximize2 className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <span className="text-[11px] sm:text-xs text-gray-400 dark:text-gray-500 font-medium block">
              Diện tích
            </span>
            <b className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
              {room.area}
            </b>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 pl-3 sm:pl-6">
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
            <Users className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <span className="text-[11px] sm:text-xs text-gray-400 dark:text-gray-500 font-medium block">
              Sức chứa
            </span>
            <b className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
              {room.capacity}
            </b>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 pl-3 sm:pl-6">
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
            <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <span className="text-[11px] sm:text-xs text-gray-400 dark:text-gray-500 font-medium block">
              Tiền cọc
            </span>
            <b className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
              {room.deposit}
            </b>
          </div>
        </div>
      </div>

      {/* 5. KHỐI NỘI DUNG CHÍNH (2 CỘT: TRÁI = THÔNG TIN CHI TIẾT & TIỆN NGHI, PHẢI = WIDGET ĐẶT LỊCH XEM) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* === CỘT TRÁI: THÔNG TIN PHÒNG, ĐIỀU KHOẢN, PHÂN LOẠI & TIỆN NGHI === */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-8">
          {/* PHẦN 1: THÔNG TIN CẦN BIẾT TRƯỚC KHI XEM PHÒNG */}
          <div className="rounded-3xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 sm:p-8 shadow-sm space-y-5">
            <RoomDescription
              description={{
                intro: room.description,
                features: room.rules,
              }}
            />

            {/* 3 Thẻ phân loại: LOẠI PHÒNG, TÒA NHÀ, VỊ TRÍ TẦNG */}
            {/* <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-4">
              <div className="rounded-2xl bg-amber-50/40 dark:bg-gray-800/60 border border-amber-100/60 dark:border-gray-700/60 p-4">
                <span className="text-[11px] font-bold text-gray-400 dark:text-gray-400 uppercase tracking-wider block">
                  LOẠI PHÒNG
                </span>
                <span className="text-sm font-bold text-gray-900 dark:text-white mt-1 block">
                  {room.roomType}
                </span>
              </div>

              <div className="rounded-2xl bg-amber-50/40 dark:bg-gray-800/60 border border-amber-100/60 dark:border-gray-700/60 p-4">
                <span className="text-[11px] font-bold text-gray-400 dark:text-gray-400 uppercase tracking-wider block">
                  TÒA NHÀ
                </span>
                <span className="text-sm font-bold text-gray-900 dark:text-white mt-1 block truncate" title={room.building}>
                  {room.building}
                </span>
              </div>

              <div className="rounded-2xl bg-amber-50/40 dark:bg-gray-800/60 border border-amber-100/60 dark:border-gray-700/60 p-4">
                <span className="text-[11px] font-bold text-gray-400 dark:text-gray-400 uppercase tracking-wider block">
                  VỊ TRÍ TẦNG
                </span>
                <span className="text-sm font-bold text-gray-900 dark:text-white mt-1 block">
                  {room.floor}
                </span>
              </div>
            </div> */}
          </div>

          {/* PHẦN 2: TIỆN NGHI HIỆN CÓ */}
          <div className="rounded-3xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 sm:p-8 shadow-sm space-y-6">
            <RoomAmenities amenities={MOCK_AMENITIES}/>
          </div>
        </div>

        {/* === CỘT PHẢI: WIDGET FORM ĐẶT LỊCH XEM PHÒNG (STICKY) === */}
        <div ref={bookingFormRef} className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24">
          <BookingFormWidget 
            roomName={room.name} 
            supportPhone={room.supportPhone} 
            onSubmitSuccess={(data) => console.log("Gửi yêu cầu thành công:", data)}
          />
        </div>
      </div>

      {/* 6. MODAL LIGHTBOX XEM CHI TIẾT TOÀN BỘ ẢNH */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 transition-opacity animate-in fade-in duration-200"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-5xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Nút đóng */}
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute -top-12 right-0 p-2 text-white/80 hover:text-white rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Ảnh chính hiển thị trong lightbox */}
            <div className="relative w-full max-h-[75vh] flex items-center justify-center overflow-hidden rounded-2xl">
              <img
                src={room.images[activePhotoIdx]?.url}
                alt={room.images[activePhotoIdx]?.caption}
                className="max-h-[75vh] w-auto max-w-full object-contain rounded-xl shadow-2xl"
              />

              {/* Nút lùi ảnh */}
              <button
                type="button"
                onClick={() =>
                  setActivePhotoIdx((prev) =>
                    prev === 0 ? room.images.length - 1 : prev - 1
                  )
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/50 hover:bg-black/80 text-white backdrop-blur-sm transition cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              {/* Nút tới ảnh */}
              <button
                type="button"
                onClick={() =>
                  setActivePhotoIdx((prev) =>
                    prev === room.images.length - 1 ? 0 : prev + 1
                  )
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/50 hover:bg-black/80 text-white backdrop-blur-sm transition cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            {/* Caption & Đếm số ảnh */}
            <div className="w-full text-center text-white mt-4 space-y-1">
              <p className="text-sm font-medium text-white/90">
                {room.images[activePhotoIdx]?.caption}
              </p>
              <span className="text-xs text-white/60">
                Ảnh {activePhotoIdx + 1} / {room.images.length}
              </span>
            </div>

            {/* Danh sách thumbnails thu nhỏ bên dưới */}
            <div className="flex items-center gap-2 mt-4 overflow-x-auto max-w-full pb-2">
              {room.images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActivePhotoIdx(idx)}
                  className={`relative h-14 w-20 shrink-0 rounded-lg overflow-hidden border-2 transition cursor-pointer ${
                    activePhotoIdx === idx
                      ? "border-amber-500 scale-105"
                      : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

