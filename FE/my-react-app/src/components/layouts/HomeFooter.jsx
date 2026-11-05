import React from "react";
import { Link } from "react-router-dom";

/**
 * HomeFooter: Footer dùng chung cho các trang public (hiển thị cùng HomeHeader).
 */
export default function HomeFooter() {
  return (
    <footer className="bg-white border-t border-neutral-200 pt-12 pb-7 text-neutral-600 text-xs sm:text-[13px]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-7 pb-10 border-b border-neutral-100">
          <div className="lg:col-span-2 space-y-3.5">
            <a
              href="#home"
              className="flex items-center gap-2.5 hover:opacity-80 transition"
            >
              <div className="w-8 h-8 rounded-xl bg-neutral-100 flex items-center justify-center text-white font-bold">
                <img
                  src="/LastLogo.png"
                  alt="Logo"
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="text-lg font-bold tracking-tight text-neutral-950 hover:text-neutral-700 transition">
                Trọ<span className="text-neutral-900">Hub</span>
              </span>
            </a>
            <p className="text-neutral-500 text-xs leading-relaxed max-w-sm">
              Nền tảng số hóa quản lý phòng trọ, căn hộ cho thuê và kết nối
              khách thuê thông minh. Giải pháp đơn giản, minh bạch và tiết kiệm
              chi phí vận hành.
            </p>
            <div className="pt-1 text-[11px] text-neutral-400">
              Dự án Niên luận cơ sở ngành Khoa học máy tính - Quản lý Nhà trọ
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-900">
              Chức năng
            </p>
            <ul className="space-y-1.5 text-xs text-neutral-600">
              <li>
                <a
                  href="#features"
                  className="hover:text-neutral-900 hover:underline transition"
                >
                  Quản lý dãy phòng
                </a>
              </li>
              <li>
                <a
                  href="#features"
                  className="hover:text-neutral-900 hover:underline transition"
                >
                  Tính tiền điện nước
                </a>
              </li>
              <li>
                <a
                  href="#features"
                  className="hover:text-neutral-900 hover:underline transition"
                >
                  Quản lý hợp đồng &amp; cọc
                </a>
              </li>
              <li>
                <a
                  href="#features"
                  className="hover:text-neutral-900 hover:underline transition"
                >
                  Báo cáo doanh thu
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-900">
              Liên kết
            </p>
            <ul className="space-y-1.5 text-xs text-neutral-600">
              <li>
                <a
                  href="#about"
                  className="hover:text-neutral-900 hover:underline transition"
                >
                  Giới thiệu nền tảng
                </a>
              </li>
              <li>
                <a
                  href="#benefits"
                  className="hover:text-neutral-900 hover:underline transition"
                >
                  Lợi ích sử dụng
                </a>
              </li>
              <li>
                <a
                  href="#faq"
                  className="hover:text-neutral-900 hover:underline transition"
                >
                  Câu hỏi thường gặp
                </a>
              </li>
              <li>
                <Link
                  to="/login"
                  className="hover:text-neutral-900 hover:underline transition"
                >
                  Đăng nhập / Đăng ký
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-900">
              Liên hệ hỗ trợ
            </p>
            <ul className="space-y-1.5 text-[11px] sm:text-xs text-neutral-500">
              <li className="flex items-start gap-1.5 hover:text-neutral-700 transition">
                <span className="text-neutral-700 font-bold">📍</span>
                <span>Khu II, Đ. 3/2, Q. Ninh Kiều, TP. Cần Thơ</span>
              </li>
              <li className="flex items-center gap-1.5 hover:text-neutral-700 transition">
                <span className="text-neutral-700 font-bold">📞</span>
                <a
                  href="tel:0364612570"
                  className="hover:text-neutral-900 hover:underline transition"
                >
                  Hotline: 0364.612.570 (8h - 21h)
                </a>
              </li>
              <li className="flex items-center gap-1.5 hover:text-neutral-700 transition">
                <span className="text-neutral-700 font-bold">✉️</span>
                <a
                  href="mailto:lienhe@trohub.vn"
                  className="hover:text-neutral-900 hover:underline transition"
                >
                  Email: lienhe@trohub.vn
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between text-[11px] text-neutral-400 gap-2.5">
          <p>© 2026 Trọ Hub. Tất cả các quyền được bảo lưu.</p>
          <p className="flex items-center gap-3.5">
            <span className="hover:text-neutral-700 hover:underline cursor-pointer transition">
              Điều khoản sử dụng
            </span>
            <span className="hover:text-neutral-700 hover:underline cursor-pointer transition">
              Chính sách bảo mật
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
