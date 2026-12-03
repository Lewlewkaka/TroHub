import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Loader2, ImagePlus } from "lucide-react";
import api from "../util/api";
import { getCurrentUser } from "../util/currentUser";

import RoomDetailHeader from "../ui/RoomDetailHeader";
import RoomImageGallery from "../ui/RoomImageGallery";
import RoomQuickSpecs from "../ui/RoomQuickSpecs";
import RoomPriceCard from "../ui/RoomPriceCard";
import RoomDescription from "../ui/Room_description";
import RoomAmenities from "../ui/Amenity-info";
import BookingFormWidget from "../ui/Booking";
import BookingSuccessModal from "../ui/BookingSuccessModal";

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
  const fileInputRef = useRef(null);

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showBookingSuccess, setShowBookingSuccess] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [roomImage, setRoomImage] = useState(null);

  useEffect(() => {
    const fetchRoomDetail = async () => {
      setLoading(true);
      try {
        const data = await api.get(`/api/rooms/${id}`);

        const mappedRoom = {
          id: data.id,
          name: `Phòng ${data.name} - ${data.house.name}`,
          subtitle: data.name,
          houseId: data.houseId,
          statusBadge:
            data.status === "EMPTY" ? "CÓ THỂ DỌN VÀO NGAY" : "ĐÃ CHO THUÊ",
          status: data.status.toLowerCase(),
          description:
            data.description?.intro || "Đang cập nhật mô tả chi tiết...",
          basePrice: data.price,
          priceDisplay: formatPrice(data.price),
          priceUnit: "tháng",
          deposit: formatPrice(data.deposit),
          depositValue: data.deposit,
          estimatedTotal: formatPrice(data.price + data.deposit),
          moveInCostValue: data.price + data.deposit,
          area: data.area ? `${data.area} m²` : "Chưa rõ",
          areaValue: data.area ?? "",
          capacity: data.capacity ? `Tối đa ${data.capacity} người` : "Chưa rõ",
          capacityValue: data.capacity ?? "",
          roomType: data.categoryName || "Chưa phân loại",
          supportPhone: data.landlord.phone,

          house: {
            name: data.house.name,
            address: data.house.address,
          },

          images: data.images.map((img, index) => ({
            id: img.id,
            url: img.url,
            caption: `Hình ảnh phòng ${index + 1}`,
          })),

          rules: data.description?.features || [
            `Giá thuê: ${formatPrice(data.price)}/tháng`,
            `Tiền cọc: ${formatPrice(data.deposit)}`,
            `Điện, nước tính theo giá nhà nước`,
          ],

          amenities: data.amenities || [],

          reviews: data.reviews || [],
        };

        if (data.images && data.images.length > 0) {
          setRoomImage(data.images[0].url);
        }

        setRoom({ ...mappedRoom, isListing: data.isListing ?? true });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchRoomDetail();
  }, [id]);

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

  const handleStatusChange = (newStatus) => {
    setRoom((prev) => ({ ...prev, status: newStatus }));
  };

  const handleRoomUpdated = (updatedData) => {
    // reload lại full data từ API sau khi sửa
    setRoom((prev) => ({
      ...prev,
      subtitle: updatedData.name ?? prev.subtitle,
      name: updatedData.name
        ? `Phòng ${updatedData.name} - ${prev.house?.name}`
        : prev.name,
      basePrice: updatedData.price ?? prev.basePrice,
      priceDisplay: updatedData.price
        ? formatPrice(Number(updatedData.price))
        : prev.priceDisplay,
      deposit: updatedData.deposit
        ? formatPrice(Number(updatedData.deposit))
        : prev.deposit,
      area: updatedData.area ? `${updatedData.area} m²` : prev.area,
      areaValue: updatedData.area ?? prev.areaValue,
      capacity: updatedData.capacity
        ? `Tối đa ${updatedData.capacity} người`
        : prev.capacity,
      capacityValue: updatedData.capacity ?? prev.capacityValue,
      depositValue: updatedData.deposit ?? prev.depositValue,
      isListing: updatedData.isListing ?? prev.isListing,
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Vui lòng chọn file ảnh!");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const uploadData = await api.post("/api/upload", formData);
      const imageUrl = uploadData.url;

      await api.put(`/api/rooms/${id}/image`, { imageUrl });
      setRoomImage(imageUrl);
    } catch (err) {
      alert(err.message || "Không tải lên được ảnh");
    }
  };

  const currentUser = getCurrentUser(user);
  const canBook =
    currentUser?.role !== "LANDLORD" && currentUser?.role !== "SUPER_ADMIN";

  const handleInstantBook = async () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    if (!currentUser.phone) {
      alert("Vui lòng cập nhật số điện thoại trong hồ sơ trước khi đặt phòng.");
      return;
    }

    setBookingLoading(true);
    try {
      await api.post(`/api/rooms/${room.id}/book`, {
        fullName: currentUser.name,
        phone: currentUser.phone,
      });

      setRoom((prev) => ({
        ...prev,
        status: "rented",
        statusBadge: "ĐÃ CHO THUÊ",
      }));
      setShowBookingSuccess(true);
    } catch (err) {
      alert(err.message || "Đặt phòng thất bại, vui lòng thử lại!");
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20">
        <Loader2 className="w-8 h-8 text-[#61afef] animate-spin mb-3" />
        <p className="text-sm text-neutral-600 dark:text-neutral-500">Đang tải thông tin phòng...</p>
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl text-[#e06c75] mb-2 font-bold">
          Không tìm thấy phòng!
        </h2>
        <p className="text-neutral-600 dark:text-neutral-500 mb-4">{error}</p>
        <button
          onClick={() => navigate("/rooms")}
          className="text-[#61afef] underline cursor-pointer"
        >
          Quay lại danh sách phòng
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
        <div className="flex-1">
          <RoomDetailHeader
            user={user}
            room={room}
            onScrollToBooking={scrollToBookingForm}
            onStatusChange={handleStatusChange}
            onRoomUpdated={handleRoomUpdated}
          />
        </div>

        <RoomPriceCard
          priceDisplay={room.priceDisplay}
          priceUnit={room.priceUnit}
          deposit={room.deposit}
          estimatedTotal={room.estimatedTotal}
          loading={bookingLoading}
          onBook={
            canBook && room.status === "empty" ? handleInstantBook : undefined
          }
        />
      </div>

      
      <RoomImageGallery images={room.images} roomName={room.name} />

      <input
        type="file"
        hidden
        ref={fileInputRef}
        accept="image/*"
        onChange={handleFileUpload}
      />

      {currentUser?.role === "LANDLORD" && (
        <div
          className="rounded-md border border-dashed border-gray-300 bg-gray-50 dark:border-neutral-700 dark:bg-neutral-800/50 p-8 text-center cursor-pointer hover:bg-gray-100 dark:hover:bg-neutral-800/30 transition"
          onClick={() => fileInputRef.current.click()}
        >
          {roomImage ? (
            <img
              src={roomImage}
              alt="Phòng"
              className="w-32 h-32 mx-auto rounded-md object-cover"
            />
          ) : (
            <>
              <ImagePlus className="w-8 h-8 mx-auto mb-2 text-gray-400" />
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                Thêm ảnh phòng
              </p>
            </>
          )}
        </div>
      )}

      
      <RoomQuickSpecs
        area={room.area}
        capacity={room.capacity}
        deposit={room.deposit}
        status={room.status}
      />

      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          
          <div className="rounded-md border border-gray-100 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 sm:p-6 shadow-sm">
            <RoomDescription
              description={{
                intro: room.description,
                features: room.rules,
              }}
            />
          </div>

          
          <div className="rounded-md border border-gray-100 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 sm:p-6 shadow-sm">
            <RoomAmenities
              amenities={room.amenities}
              moveInCost={room.moveInCostValue}
              reviews={room.reviews}
            />
          </div>
        </div>

        
        <div
          ref={bookingFormRef}
          className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24"
        >
          <BookingFormWidget
            roomId={room.id}
            roomName={room.name}
            supportPhone={room.supportPhone}
          />
        </div>
      </div>

      
      <BookingSuccessModal
        open={showBookingSuccess}
        onClose={() => setShowBookingSuccess(false)}
        roomName={room.name}
        priceDisplay={room.priceDisplay}
      />
    </div>
  );
}
