import React from "react";
import { Link } from "react-router-dom";
import { MapPin, Phone, Mail } from "lucide-react";

const FEATURE_LINKS = [
  { label: "Quản lý dãy phòng", href: "#features" },
  { label: "Tính tiền điện nước", href: "#features" },
  { label: "Quản lý hợp đồng & cọc", href: "#features" },
  { label: "Báo cáo doanh thu", href: "#features" },
];

const USEFUL_LINKS = [
  { label: "Giới thiệu nền tảng", href: "#about" },
  { label: "Lợi ích sử dụng", href: "#benefits" },
  { label: "Câu hỏi thường gặp", href: "#faq" },
];

export default function HomeFooter() {
  return (
    <footer className="border-t border-neutral-200 bg-white text-neutral-600">
      <div className="mx-auto w-full max-w-7xl px-5 pt-8 pb-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-12">
          
          <div className="sm:col-span-2 lg:col-span-4">
            <a
              href="#home"
              className="inline-flex items-center gap-2.5 transition hover:opacity-80"
            >
              <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-md bg-neutral-100">
                <img
                  src="/LastLogo.png"
                  alt="Trọ Hub"
                  className="h-full w-full object-cover"
                />
              </span>
              <span className="text-lg font-bold tracking-tight text-neutral-950">
                Trọ<span className="text-neutral-900">Hub</span>
              </span>
            </a>

            <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-neutral-500">
              Nền tảng số hóa quản lý phòng trọ, căn hộ cho thuê và kết nối
              khách thuê thông minh. Giải pháp đơn giản, minh bạch và tiết kiệm
              chi phí vận hành.
            </p>

            <p className="mt-4 border-l-2 border-neutral-200 pl-3 text-[11px] leading-relaxed text-neutral-400">
              Dự án Niên luận cơ sở ngành Khoa học máy tính — Quản lý Nhà trọ
            </p>
          </div>

          
          <nav className="lg:col-span-2" aria-label="Chức năng">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-900">
              Chức năng
            </h3>
            <ul className="mt-3 space-y-2">
              {FEATURE_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="inline-block text-[13px] leading-snug text-neutral-600 transition-colors hover:text-neutral-950"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          
          <nav className="lg:col-span-2" aria-label="Liên kết">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-900">
              Liên kết
            </h3>
            <ul className="mt-3 space-y-2">
              {USEFUL_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="inline-block text-[13px] leading-snug text-neutral-600 transition-colors hover:text-neutral-950"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  to="/login"
                  className="inline-block text-[13px] leading-snug text-neutral-600 transition-colors hover:text-neutral-950"
                >
                  Đăng nhập / Đăng ký
                </Link>
              </li>
            </ul>
          </nav>

          
          <div className="min-w-0 sm:col-span-2 lg:col-span-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-900">
              Liên hệ hỗ trợ
            </h3>
            <ul className="mt-3 space-y-2 text-[13px] text-neutral-500">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                <span className="leading-relaxed">
                  Khu II, Đ. 3/2, Q. Ninh Kiều, TP. Cần Thơ
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                <a
                  href="tel:0364612570"
                  className="leading-relaxed transition-colors hover:text-neutral-950"
                >
                  Hotline: 0364.612.570 (8h – 21h)
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                <a
                  href="mailto:lienhe@trohub.vn"
                  className="break-all leading-relaxed transition-colors hover:text-neutral-950"
                >
                  lienhe@trohub.vn
                </a>
              </li>
            </ul>
          </div>
        </div>

        
        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-neutral-100 pt-4 text-[11px] text-neutral-400 sm:flex-row">
          <p className="text-center sm:text-left">
            © 2026 Trọ Hub. Tất cả các quyền được bảo lưu.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5">
            <button
              type="button"
              className="whitespace-nowrap transition-colors hover:text-neutral-700"
            >
              Điều khoản sử dụng
            </button>
            <button
              type="button"
              className="whitespace-nowrap transition-colors hover:text-neutral-700"
            >
              Chính sách bảo mật
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
