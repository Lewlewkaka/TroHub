import React from "react";

// 1. SỬA LỖI: Đổi ngoặc vuông [] thành ngoặc nhọn {} để biến nó thành Object
const mockData = {
    "intro": "Phòng 203 thuộc mô hình thuê theo giường, phù hợp với các bạn muốn ở ghép nhưng vẫn có không gian ngủ riêng tư.",
    "features": [
        "Giá thuê: 2.000.000 đồng/giường/tháng",
        "Các giường được thiết kế dạng khoang riêng, bố trí thành 2 tầng, có vách ngăn bao quanh giúp tách biệt từng vị trí ngủ",
        "Mỗi giường có đệm, ổ cắm điện, hệ kệ/tủ để đồ ngay đầu giường; một số vị trí có quạt riêng và đèn hắt, thuận tiện sinh hoạt",
        "Không gian phòng được bố trí nhiều giường nhưng lối đi giữa các khu vực vẫn khá thoáng",
        "Có khu vực bàn ghế riêng để ngồi ăn uống, học tập hoặc làm việc",
        "Phòng có điều hòa, tủ lạnh và khu bếp riêng với tủ bếp, bồn rửa, hút mùi, thuận tiện nấu ăn",
        "Nhà vệ sinh khép kín, có bình nóng lạnh, lavabo, gương và vòi tắm",
        "Tòa nhà có thang máy, khóa cửa vân tay và máy giặt dùng chung",
        "Điện: 4.000 đồng/số",
        "Nước: 35.000 đồng/m3"
    ]
};

// 2. BIẾN THÀNH PROPS: Để truyền data động từ API vào dễ dàng
export default function Description({ description = mockData }) {
    if (!description) return null;

    return (
        <div className="mb-8">
            <h3 className="text-xs font-bold text-orange-600 uppercase tracking-wider mb-2">
                Thông tin phòng
            </h3>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
                Thông tin cần biết trước khi xem phòng
            </h2>

            {description.intro && (
                <p className="text-sm text-slate-700 dark:text-slate-300 mb-6 leading-relaxed">
                    {description.intro}
                </p>
            )}

            {description.features && description.features.length > 0 && (
                <ul className="space-y-3">
                    {description.features.map((item, index) => (
                        <li key={index} className="flex items-start text-sm text-slate-600 dark:text-slate-400">
                            {/* Chấm tròn nhỏ */}
                            <span className="mr-3 mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400 dark:bg-slate-500"></span>
                            <span className="leading-relaxed">{item}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}