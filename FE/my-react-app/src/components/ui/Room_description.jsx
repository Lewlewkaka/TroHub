import React from "react";

const mockData = {
    "intro": "Phòng cho thuê nguyên căn, phù hợp với một người thuê sinh sống và làm việc lâu dài.",
    "features": [
        "Giá thuê: 2.000.000 đồng/tháng",
        "Phòng có không gian ngủ, bàn làm việc và tủ đồ riêng",
        "Có điều hòa, tủ lạnh và khu bếp riêng với tủ bếp, bồn rửa, hút mùi",
        "Nhà vệ sinh khép kín, có bình nóng lạnh, lavabo, gương và vòi tắm",
        "Tòa nhà có thang máy, khóa cửa vân tay và máy giặt dùng chung",
        "Điện: 4.000 đồng/số",
        "Nước: 35.000 đồng/m3"
    ]
};

export default function Description({ description = mockData }) {
    if (!description) return null;

    const features = Array.isArray(description.features)
        ? description.features
        : typeof description.features === "string"
            ? description.features
                .split(/[,\n;]+/)
                .map((item) => item.trim())
                .filter(Boolean)
            : [];

    return (
        <div className="mb-8">
            <h3 className="text-xs font-bold text-[#d19a66] uppercase tracking-wider mb-2">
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

            {features.length > 0 && (
                <ul className="space-y-3">
                    {features.map((item, index) => (
                        <li key={index} className="flex items-start text-sm text-slate-600 dark:text-slate-400">
                            
                            <span className="mr-3 mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400 dark:bg-slate-500"></span>
                            <span className="leading-relaxed">{item}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}