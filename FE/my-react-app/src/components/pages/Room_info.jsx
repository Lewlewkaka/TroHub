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

const normalizeFeatures = (features) => {
  if (Array.isArray(features)) {
    return features.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof features === "string") {
    return features
      .split(/[,\n;]+/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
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
  const [uploadingImages, setUploadingImages] = useState(false);

  useEffect(() => {
    const fetchRoomDetail = async () => {
      setLoading(true);
      try {
        const data = await api.get(`/api/rooms/${id}`);

        const features = normalizeFeatures(data.description?.features);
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

          rules: features.length > 0 ? features : [
            `Giá thuê: ${formatPrice(data.price)}/tháng`,
            `Tiền cọc: ${formatPrice(data.deposit)}`,
            `Điện, nước tính theo giá nhà nước`,
          ],

          amenities: data.amenities || [],

          reviews: data.reviews || [],
        };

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
      depositValue: updatedData.deposit ?? prev.depositValue,
      isListing: updatedData.isListing ?? prev.isListing,
    }));
  };

  const MAX_ROOM_IMAGES = 3;

  const applyRoomImages = (images) => {
    const mapped = (images || []).map((img, index) => ({
      id: img.id || `${img.url}-${index}`,
      url: img.url,
      caption: `Hình ảnh phòng ${index + 1}`,
    }));
    setRoom((prev) => ({ ...prev, images: mapped }));
  };

  const saveRoomImages = async (urls) => {
    const data = await api.put(`/api/rooms/${id}/images`, { imageUrls: urls });
    applyRoomImages(data?.images || urls.map((url, index) => ({ id: url, url, isMain: index === 0 })));
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    const currentUrls = (room.images || []).map((img) => img.url);
    const remainingSlots = MAX_ROOM_IMAGES - currentUrls.length;
    if (remainingSlots <= 0) {
      alert(`Mỗi phòng chỉ được tối đa ${MAX_ROOM_IMAGES} ảnh.`);
      return;
    }

    const imageFiles = files.filter((file) => file.type.startsWith("image/"));
    if (imageFiles.length === 0) {
      alert("Vui lòng chọn file ảnh!");
      return;
    }

    if (imageFiles.length > remainingSlots) {
      alert(
        `Chỉ còn ${remainingSlots} slot ảnh trống, hệ thống sẽ thêm ${remainingSlots} ảnh đầu tiên.`,
      );
    }

    const filesToUpload = imageFiles.slice(0, remainingSlots);
    setUploadingImages(true);
    try {
      const uploadedUrls = [];
      for (const file of filesToUpload) {
        const formData = new FormData();
        formData.append("file", file);
        const uploadData = await api.post("/api/upload", formData);
        uploadedUrls.push(uploadData.url);
      }

      await saveRoomImages([...currentUrls, ...uploadedUrls]);
    } catch (err) {
      alert(err.message || "Không tải lên được ảnh");
    } finally {
      setUploadingImages(false);
    }
  };

  const handleRemoveImage = async (urlToRemove) => {
    if (!window.confirm("Xóa ảnh này khỏi phòng?")) return;
    const nextUrls = (room.images || [])
      .map((img) => img.url)
      .filter((url) => url !== urlToRemove);

    setUploadingImages(true);
    try {
      await saveRoomImages(nextUrls);
    } catch (err) {
      alert(err.message || "Không xóa được ảnh");
    } finally {
      setUploadingImages(false);
    }
  };

  const handleSetMainImage = async (urlToMain) => {
    const currentUrls = (room.images || []).map((img) => img.url);
    if (currentUrls[0] === urlToMain) return;
    const nextUrls = [
      urlToMain,
      ...currentUrls.filter((url) => url !== urlToMain),
    ];

    setUploadingImages(true);
    try {
      await saveRoomImages(nextUrls);
    } catch (err) {
      alert(err.message || "Không đặt được ảnh chính");
    } finally {
      setUploadingImages(false);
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
        multiple
        ref={fileInputRef}
        accept="image/*"
        onChange={handleFileUpload}
      />

      {currentUser?.role === "LANDLORD" && (
        <div className="rounded-md border border-dashed border-gray-300 bg-gray-50 dark:border-neutral-700 dark:bg-neutral-800/50 p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                Ảnh phòng
              </h3>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Tối đa {MAX_ROOM_IMAGES} ảnh · ảnh đầu tiên là ảnh chính
              </p>
            </div>
            <span className="rounded-md bg-white px-2 py-1 text-[11px] font-semibold text-gray-600 border border-gray-200 dark:border-neutral-700 dark:bg-neutral-900 dark:text-gray-300">
              {(room.images || []).length}/{MAX_ROOM_IMAGES}
            </span>
          </div>

          {uploadingImages && (
            <div className="mb-3 flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-300">
              <Loader2 className="h-4 w-4 animate-spin" />
              Đang cập nhật ảnh...
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(room.images || []).map((img, index) => (
              <div
                key={img.id || img.url}
                className="group relative overflow-hidden rounded-md border border-gray-200 bg-white dark:border-neutral-700 dark:bg-neutral-900"
              >
                <img
                  src={img.url}
                  alt={img.caption || `Ảnh phòng ${index + 1}`}
                  className="h-24 w-full object-cover"
                />
                {index === 0 && (
                  <span className="absolute left-1.5 top-1.5 rounded bg-[#e5c07b] px-1.5 py-0.5 text-[10px] font-bold text-neutral-900">
                    Ảnh chính
                  </span>
                )}
                <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 bg-gradient-to-t from-black/60 to-transparent p-1.5 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
                  {index !== 0 && (
                    <button
                      type="button"
                      onClick={() => handleSetMainImage(img.url)}
                      disabled={uploadingImages}
                      className="rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-800 hover:bg-white disabled:opacity-50 cursor-pointer"
                    >
                      Đặt chính
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(img.url)}
                    disabled={uploadingImages}
                    className="rounded bg-[#e06c75] px-1.5 py-0.5 text-[10px] font-semibold text-white hover:bg-[#e06c75]/85 disabled:opacity-50 cursor-pointer"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))}

            {(room.images || []).length < MAX_ROOM_IMAGES && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImages}
                className="flex h-24 min-h-24 flex-col items-center justify-center gap-1 rounded-md border border-dashed border-gray-300 bg-white text-gray-500 transition hover:border-[#61afef] hover:text-[#61afef] disabled:opacity-50 cursor-pointer dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-400"
              >
                <ImagePlus className="h-6 w-6" />
                <span className="text-[11px] font-semibold">Thêm ảnh</span>
              </button>
            )}
          </div>
        </div>
      )}

      
      <RoomQuickSpecs
        area={room.area}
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
