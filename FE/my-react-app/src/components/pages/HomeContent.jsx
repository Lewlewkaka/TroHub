import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Search,
  Building,
  Users,
  FileSpreadsheet,
  Zap,
  BarChart3,
  ShieldCheck,
  Clock,
  Check,
  X as CloseIcon,
  Star,
  Quote,
  BadgeCheck,
} from "lucide-react";

// Helper component for bouncing words on page load
function BouncingWord({ word, delay = 0, className = "" }) {
  return (
    <span
      className={`inline-block animate-word-bounce transition-transform duration-200 hover:-translate-y-1.5 ${className}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {word}&nbsp;
    </span>
  );
}

// Dữ liệu đánh giá minh hoạ cho phần PR hệ thống
const TESTIMONIALS = [
  {
    name: "Nguyễn Văn Hùng",
    role: "Chủ 3 dãy trọ · Cần Thơ",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
    quote:
      "Trước đây mỗi cuối tháng tôi phải mất gần 2 ngày để chốt điện nước cho 40 phòng. Giờ chỉ cần nhập chỉ số, hệ thống tự tính và xuất hoá đơn, sai sót gần như bằng 0.",
  },
  {
    name: "PGS.TS. Trần Quốc Bảo",
    role: "Giảng viên Đại học · Chủ khu trọ sinh viên",
    avatar: "https://randomuser.me/api/portraits/men/46.jpg",
    highlight: true,
    quote:
      "Tôi đánh giá cao cách Trọ Hub số hoá hợp đồng và hoá đơn. Sinh viên thuê trọ có thể tự tra cứu mọi khoản phí, minh bạch và chuyên nghiệp hơn hẳn cách làm thủ công.",
  },
  {
    name: "Lê Minh Tuấn",
    role: "Giám đốc chuỗi căn hộ dịch vụ",
    avatar: "https://randomuser.me/api/portraits/men/75.jpg",
    quote:
      "Chúng tôi vận hành hơn 100 phòng trên hệ thống. Báo cáo doanh thu và tỷ lệ lấp đầy theo thời gian thực giúp việc ra quyết định mở rộng nhanh và chính xác.",
  },
];

export default function HomeContent({ user }) {
  const line1Words = ["Quản", "lý", "nhà", "trọ", "thảnh", "thơi,"];
  const line2WordsGradient = ["tìm", "kiếm", "phòng", "trọ"];
  const line2WordsNormal = ["dễ", "dàng"];

  return (
    <>
      <main id="home">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden pt-10 pb-14 lg:pt-16 lg:pb-20 bg-gradient-to-b from-neutral-100/70 via-white to-neutral-50">
          <div className="absolute inset-0 -z-10 pointer-events-none opacity-40">
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-neutral-200/60 rounded-full blur-3xl"></div>
            <div className="absolute top-96 right-10 w-[300px] h-[300px] bg-neutral-200/40 rounded-full blur-2xl"></div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-neutral-800 text-[11px] sm:text-xs font-medium animate-badge-bounce">
                <span className="flex h-2 w-2 rounded-full bg-neutral-900 animate-pulse"></span>
                Giải pháp số hoá quản lý phòng trọ thông minh &amp; hiện đại
              </div>

              {/* H1 with bouncy words on page load */}
              <h1 className="text-2xl sm:text-3xl lg:text-[40px] font-extrabold text-neutral-900 tracking-tight leading-snug sm:leading-tight">
                <span className="inline-block">
                  {line1Words.map((word, idx) => (
                    <BouncingWord key={idx} word={word} delay={idx * 60} />
                  ))}
                </span>
                <br className="hidden sm:inline" />
                <span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-neutral-900 via-neutral-700 to-neutral-900">
                  {line2WordsGradient.map((word, idx) => (
                    <BouncingWord
                      key={idx}
                      word={word}
                      delay={400 + idx * 60}
                      className="text-transparent bg-clip-text bg-gradient-to-r from-neutral-900 via-neutral-700 to-neutral-900"
                    />
                  ))}
                </span>
                <span className="inline-block">
                  {line2WordsNormal.map((word, idx) => (
                    <BouncingWord
                      key={idx}
                      word={word}
                      delay={660 + idx * 60}
                    />
                  ))}
                </span>
              </h1>

              <p
                className="text-sm sm:text-[15px] text-neutral-600 max-w-2xl mx-auto leading-relaxed animate-soft-bounce"
                style={{ animationDelay: "750ms" }}
              >
                <strong className="font-semibold text-neutral-900">
                  Trọ Hub
                </strong>{" "}
                kết nối chủ trọ và người thuê trên một nền tảng đồng nhất. Tạm
                biệt sổ sách ghi tay, tự động chốt điện nước, quản lý hợp đồng
                và theo dõi hóa đơn chỉ với vài thao tác.
              </p>

              <div
                className="flex flex-wrap items-center justify-center gap-3 pt-1 animate-soft-bounce"
                style={{ animationDelay: "900ms" }}
              >
                <Link
                  to="/pricing"
                  className="px-5 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-xs sm:text-sm shadow-md shadow-neutral-900/15 transition active:scale-95 flex items-center gap-1.5"
                >
                  <span>Bảng giá</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <a
                  href="#features"
                  className="px-5 py-2.5 rounded-xl bg-white hover:bg-neutral-100 text-neutral-700 border border-neutral-300 font-semibold text-xs sm:text-sm transition"
                >
                  Tìm hiểu tính năng
                </a>
              </div>

              <div
                className="pt-6 grid grid-cols-3 gap-2 sm:gap-6 border-t border-neutral-200 max-w-xl mx-auto text-center animate-soft-bounce"
                style={{ animationDelay: "1050ms" }}
              >
                <div>
                  <p className="text-lg sm:text-xl font-bold text-neutral-900">
                    100+
                  </p>
                  <p className="text-[11px] sm:text-xs text-neutral-500 font-medium">
                    Nhà trọ tin dùng
                  </p>
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-bold text-neutral-900">
                    90%
                  </p>
                  <p className="text-[11px] sm:text-xs text-neutral-500 font-medium">
                    Tiết kiệm thời gian
                  </p>
                </div>
                <div>
                  <p className="text-lg sm:text-xl font-bold text-neutral-900">
                    100%
                  </p>
                  <p className="text-[11px] sm:text-xs text-neutral-500 font-medium">
                    Minh bạch điện nước
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT SECTION */}
        <section
          id="about"
          className="py-14 sm:py-20 bg-white border-y border-neutral-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                Vấn đề &amp; Sứ mệnh
              </p>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-neutral-900 tracking-tight">
                Xoá bỏ rào cản sổ sách, nâng cấp trải nghiệm quản lý
              </h2>
              <p className="mt-2.5 text-neutral-600 text-xs sm:text-sm leading-relaxed">
                Việc ghi chép thủ công bằng sổ tay hay bảng tính Excel rời rạc
                thường dẫn đến sai sót số liệu điện nước, thất lạc hợp đồng và
                tốn nhiều công sức đối soát mỗi cuối tháng.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
              {/* Card Cũ */}
              <div className="p-5 sm:p-7 rounded-2xl bg-neutral-100/50 border border-neutral-200 flex flex-col justify-between">
                <div className="space-y-3.5">
                  <div className="w-11 h-11 rounded-xl bg-neutral-200 text-neutral-700 flex items-center justify-center font-bold text-lg">
                    <CloseIcon className="w-5 h-5 text-neutral-600" />
                  </div>
                  <h3 className="text-base font-bold text-neutral-900">
                    Quản lý kiểu cũ
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                    <li className="flex items-start gap-2">
                      <span className="text-neutral-400 font-bold">•</span>
                      <span>
                        Ghi chép sổ sách rườm rà, dễ thất lạc biên nhận và hợp
                        đồng.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-neutral-400 font-bold">•</span>
                      <span>
                        Ghi nhầm số công tơ điện nước dẫn đến tranh cãi với
                        khách thuê.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-neutral-400 font-bold">•</span>
                      <span>
                        Mất hàng giờ mỗi tháng để tự cộng tiền và gửi giấy báo
                        thủ công.
                      </span>
                    </li>
                  </ul>
                </div>
                <div className="mt-5 pt-3.5 border-t border-neutral-200 text-[11px] font-medium text-neutral-500">
                  Khó mở rộng quy mô khi có nhiều dãy trọ
                </div>
              </div>

              {/* Card Trọ Hub */}
              <div className="p-5 sm:p-7 rounded-2xl bg-neutral-900 text-white border border-neutral-900 flex flex-col justify-between relative shadow-sm">
                <div className="space-y-3.5">
                  <div className="w-11 h-11 rounded-xl bg-neutral-800 text-white flex items-center justify-center font-bold text-lg">
                    <Check className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-base font-bold text-white">
                    Giải pháp với Trọ Hub
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-[13px] text-neutral-300 leading-relaxed">
                    <li className="flex items-start gap-2">
                      <span className="text-neutral-400 font-bold">•</span>
                      <span>
                        Lưu trữ dữ liệu phòng, người thuê, hợp đồng tập trung
                        trên hệ thống.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-neutral-400 font-bold">•</span>
                      <span>
                        Nhập chỉ số điện nước nhanh, tự động tính tổng tiền
                        chính xác 100%.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-neutral-400 font-bold">•</span>
                      <span>
                        Xuất hóa đơn rõ ràng, theo dõi tình trạng thanh toán tức
                        thời.
                      </span>
                    </li>
                  </ul>
                </div>
                <div className="mt-5 pt-3.5 border-t border-neutral-800 text-[11px] font-bold text-neutral-300">
                  Tiết kiệm đến 90% thời gian vận hành
                </div>
              </div>

              {/* Card Người thuê */}
              <div className="p-5 sm:p-7 rounded-2xl bg-neutral-50 border border-neutral-200 flex flex-col justify-between">
                <div className="space-y-3.5">
                  <div className="w-11 h-11 rounded-xl bg-neutral-200 text-neutral-700 flex items-center justify-center font-bold text-lg">
                    ★
                  </div>
                  <h3 className="text-base font-bold text-neutral-900">
                    An tâm cho Người thuê
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                    <li className="flex items-start gap-2">
                      <span className="text-neutral-400 font-bold">•</span>
                      <span>
                        Dễ dàng tìm kiếm phòng trọ chính xác về giá, vị trí và
                        tiện nghi.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-neutral-400 font-bold">•</span>
                      <span>
                        Hóa đơn hàng tháng minh bạch từng số điện, khối nước và
                        dịch vụ.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-neutral-400 font-bold">•</span>
                      <span>
                        Tra cứu hợp đồng và lịch sử nộp tiền rõ ràng, không lo
                        nhầm lẫn.
                      </span>
                    </li>
                  </ul>
                </div>
                <div className="mt-5 pt-3.5 border-t border-neutral-200 text-[11px] font-medium text-neutral-500">
                  Giao tiếp văn minh, minh bạch hai chiều
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section id="features" className="py-14 sm:py-20 bg-neutral-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                Tính năng toàn diện
              </p>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-neutral-900 tracking-tight">
                Mọi nghiệp vụ nhà trọ được đơn giản hoá
              </h2>
              <p className="mt-2.5 text-neutral-600 text-xs sm:text-sm leading-relaxed">
                Thiết kế bài bản, bám sát nhu cầu thực tế của các khu trọ, chung
                cư mini và căn hộ dịch vụ tại Việt Nam.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
              {/* Feature 1 */}
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-neutral-200 shadow-sm hover:shadow-md transition duration-200 group">
                <div className="w-11 h-11 rounded-xl bg-neutral-100 text-neutral-800 flex items-center justify-center mb-4 group-hover:bg-neutral-900 group-hover:text-white transition duration-200">
                  <Search className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-neutral-900 mb-1.5">
                  Tìm kiếm phòng thông minh
                </h3>
                <p className="text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                  Bộ lọc phòng linh hoạt theo khoảng giá, khu vực, loại phòng và
                  tiện ích (máy lạnh, gác lửng, giờ tự do) giúp người thuê tìm
                  được nơi ở ưng ý nhanh nhất.
                </p>
                <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center text-[11px] font-semibold text-neutral-800">
                  Bộ lọc chi tiết &amp; trực quan
                </div>
              </div>

              {/* Feature 2 */}
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-neutral-200 shadow-sm hover:shadow-md transition duration-200 group">
                <div className="w-11 h-11 rounded-xl bg-neutral-100 text-neutral-800 flex items-center justify-center mb-4 group-hover:bg-neutral-900 group-hover:text-white transition duration-200">
                  <Building className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-neutral-900 mb-1.5">
                  Quản lý sơ đồ phòng trọ
                </h3>
                <p className="text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                  Hiển thị trực quan trạng thái từng phòng: đã có người ở, phòng
                  đang trống hay đang bảo trì. Dễ dàng thêm mới, cập nhật giá
                  thuê và thông tin tiện nghi phòng.
                </p>
                <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center text-[11px] font-semibold text-neutral-800">
                  Phân loại phòng &amp; Trạng thái thời gian thực
                </div>
              </div>

              {/* Feature 3 */}
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-neutral-200 shadow-sm hover:shadow-md transition duration-200 group">
                <div className="w-11 h-11 rounded-xl bg-neutral-100 text-neutral-800 flex items-center justify-center mb-4 group-hover:bg-neutral-900 group-hover:text-white transition duration-200">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-neutral-900 mb-1.5">
                  Hồ sơ khách thuê &amp; Tạm trú
                </h3>
                <p className="text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                  Lưu trữ danh sách khách thuê, số điện thoại, CCCD/CMND, ngày
                  chuyển đến và thông tin xe cộ. Hỗ trợ xuất danh sách khai báo
                  tạm trú cho công an khu vực nhanh gọn.
                </p>
                <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center text-[11px] font-semibold text-neutral-800">
                  Bảo mật hồ sơ cá nhân
                </div>
              </div>

              {/* Feature 4 */}
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-neutral-200 shadow-sm hover:shadow-md transition duration-200 group">
                <div className="w-11 h-11 rounded-xl bg-neutral-100 text-neutral-800 flex items-center justify-center mb-4 group-hover:bg-neutral-900 group-hover:text-white transition duration-200">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-neutral-900 mb-1.5">
                  Hợp đồng thuê &amp; Tiền cọc
                </h3>
                <p className="text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                  Tạo lập và theo dõi thời hạn hợp đồng thuê phòng, quản lý số
                  tiền đặt cọc giữ phòng. Hệ thống tự động nhắc nhở khi hợp đồng
                  sắp hết hạn để chủ động tái ký.
                </p>
                <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center text-[11px] font-semibold text-neutral-800">
                  Cảnh báo thời hạn hợp đồng
                </div>
              </div>

              {/* Feature 5 */}
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-neutral-200 shadow-sm hover:shadow-md transition duration-200 group">
                <div className="w-11 h-11 rounded-xl bg-neutral-100 text-neutral-800 flex items-center justify-center mb-4 group-hover:bg-neutral-900 group-hover:text-white transition duration-200">
                  <Zap className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-neutral-900 mb-1.5">
                  Tính tiền điện nước tự động
                </h3>
                <p className="text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                  Nhập số điện, số nước mới hàng tháng, hệ thống tự động trừ chỉ
                  số cũ và nhân đơn giá để ra tổng tiền. Tích hợp các phí dịch
                  vụ như internet, rác, vệ sinh một cách chính xác.
                </p>
                <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center text-[11px] font-semibold text-neutral-800">
                  Hoá đơn chi tiết &amp; Minh bạch
                </div>
              </div>

              {/* Feature 6 */}
              <div className="bg-white rounded-2xl p-5 sm:p-6 border border-neutral-200 shadow-sm hover:shadow-md transition duration-200 group">
                <div className="w-11 h-11 rounded-xl bg-neutral-100 text-neutral-800 flex items-center justify-center mb-4 group-hover:bg-neutral-900 group-hover:text-white transition duration-200">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-neutral-900 mb-1.5">
                  Thống kê &amp; Báo cáo doanh thu
                </h3>
                <p className="text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                  Theo dõi biểu đồ dòng tiền theo tháng, danh sách phòng còn nợ
                  tiền thuê, tỷ lệ lấp đầy phòng để chủ trọ nắm rõ tình hình
                  kinh doanh mà không cần tính toán phức tạp.
                </p>
                <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center text-[11px] font-semibold text-neutral-800">
                  Kiểm soát công nợ tức thì
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TESTIMONIALS SECTION */}
        <section
          id="testimonials"
          className="py-14 sm:py-20 bg-white border-y border-neutral-200"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                Khách hàng nói về Trọ Hub
              </p>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-neutral-900 tracking-tight">
                Được tin dùng bởi chủ trọ, doanh nhân &amp; chuyên gia
              </h2>
              <p className="mt-2.5 text-neutral-600 text-xs sm:text-sm leading-relaxed">
                Hàng trăm chủ nhà và đơn vị vận hành đã chuyển từ sổ sách thủ
                công sang Trọ Hub. Dưới đây là chia sẻ thực tế từ họ.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
              {TESTIMONIALS.map((item) => (
                <figure
                  key={item.name}
                  className={`p-5 sm:p-7 rounded-2xl border flex flex-col justify-between shadow-sm ${
                    item.highlight
                      ? "bg-neutral-900 text-white border-neutral-900"
                      : "bg-neutral-50 text-neutral-900 border-neutral-200"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`w-3.5 h-3.5 ${
                              item.highlight
                                ? "fill-white text-white"
                                : "fill-neutral-900 text-neutral-900"
                            }`}
                          />
                        ))}
                      </div>
                      <Quote
                        className={`w-6 h-6 ${
                          item.highlight ? "text-neutral-700" : "text-neutral-300"
                        }`}
                      />
                    </div>

                    <blockquote
                      className={`mt-4 text-xs sm:text-[13px] leading-relaxed ${
                        item.highlight ? "text-neutral-200" : "text-neutral-600"
                      }`}
                    >
                      “{item.quote}”
                    </blockquote>
                  </div>

                  <figcaption
                    className={`mt-5 pt-4 border-t flex items-center gap-3 ${
                      item.highlight ? "border-neutral-800" : "border-neutral-200"
                    }`}
                  >
                    <img
                      src={item.avatar}
                      alt={item.name}
                      loading="lazy"
                      className={`w-10 h-10 rounded-full object-cover ring-2 ${
                        item.highlight ? "ring-neutral-700" : "ring-neutral-200"
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`flex items-center gap-1 text-[13px] font-bold leading-tight ${
                          item.highlight ? "text-white" : "text-neutral-900"
                        }`}
                      >
                        <span className="truncate">{item.name}</span>
                        <BadgeCheck
                          className={`w-3.5 h-3.5 shrink-0 ${
                            item.highlight ? "text-neutral-300" : "text-neutral-700"
                          }`}
                        />
                      </p>
                      <p
                        className={`mt-0.5 text-[11px] leading-snug ${
                          item.highlight ? "text-neutral-400" : "text-neutral-500"
                        }`}
                      >
                        {item.role}
                      </p>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 border-t border-neutral-200 pt-8 text-center">
              <div>
                <p className="text-lg sm:text-xl font-bold text-neutral-900">
                  500+
                </p>
                <p className="text-[11px] sm:text-xs text-neutral-500 font-medium">
                  Chủ nhà tin dùng
                </p>
              </div>
              <div className="hidden sm:block h-8 w-px bg-neutral-200" />
              <div>
                <p className="text-lg sm:text-xl font-bold text-neutral-900">
                  12.000+
                </p>
                <p className="text-[11px] sm:text-xs text-neutral-500 font-medium">
                  Phòng đang quản lý
                </p>
              </div>
              <div className="hidden sm:block h-8 w-px bg-neutral-200" />
              <div>
                <p className="text-lg sm:text-xl font-bold text-neutral-900">
                  4.9/5
                </p>
                <p className="text-[11px] sm:text-xs text-neutral-500 font-medium">
                  Điểm hài lòng
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* BENEFITS SECTION */}
        <section id="benefits" className="py-14 sm:py-20 bg-neutral-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-12">
              <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                Giá trị thiết thực
              </p>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-neutral-900 tracking-tight">
                Lý do hơn 500+ chủ nhà chọn Trọ Hub
              </h2>
              <p className="mt-2.5 text-neutral-600 text-xs sm:text-sm leading-relaxed">
                Chúng tôi tập trung vào sự tiện dụng, tốc độ và tính chính xác
                để bạn quản lý nhà trọ một cách nhẹ nhàng nhất.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm text-center sm:text-left space-y-2.5">
                <div className="w-9 h-9 rounded-xl bg-neutral-100 text-neutral-900 flex items-center justify-center font-bold text-base mx-auto sm:mx-0">
                  ⚡
                </div>
                <h3 className="text-[15px] font-bold text-neutral-900">
                  Dễ sử dụng ngay
                </h3>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Giao diện tối giản, thuần Việt. Chủ trọ dù không thạo công
                  nghệ vẫn có thể thành thạo nhập liệu chỉ sau 10 phút hướng
                  dẫn.
                </p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm text-center sm:text-left space-y-2.5">
                <div className="w-9 h-9 rounded-xl bg-neutral-100 text-neutral-900 flex items-center justify-center font-bold text-base mx-auto sm:mx-0">
                  📊
                </div>
                <h3 className="text-[15px] font-bold text-neutral-900">
                  Quản lý tập trung
                </h3>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Quản lý đồng thời nhiều nhà trọ, nhiều tầng và nhiều dãy phòng
                  trên cùng một tài khoản mà không sợ nhầm lẫn số liệu.
                </p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm text-center sm:text-left space-y-2.5">
                <div className="w-9 h-9 rounded-xl bg-neutral-100 text-neutral-900 flex items-center justify-center font-bold text-base mx-auto sm:mx-0">
                  <Clock className="w-4 h-4 text-neutral-900" />
                </div>
                <h3 className="text-[15px] font-bold text-neutral-900">
                  Tiết kiệm thời gian
                </h3>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Tự động hóa toàn bộ việc tính toán tiền điện, nước, dịch vụ và
                  xuất phiếu thu. Không còn cảnh cộng trừ thủ công mất thời
                  gian.
                </p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-sm text-center sm:text-left space-y-2.5">
                <div className="w-9 h-9 rounded-xl bg-neutral-100 text-neutral-900 flex items-center justify-center font-bold text-base mx-auto sm:mx-0">
                  <ShieldCheck className="w-4 h-4 text-neutral-900" />
                </div>
                <h3 className="text-[15px] font-bold text-neutral-900">
                  Minh bạch &amp; An tâm
                </h3>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Người thuê nhận được hóa đơn chi tiết, rõ ràng từng khoản mục
                  giúp xây dựng mối quan hệ tin cậy giữa chủ nhà và khách ở.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ SECTION */}
        <section
          id="faq"
          className="py-14 sm:py-20 bg-white border-b border-neutral-200"
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
                Giải đáp thắc mắc
              </p>
              <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900 tracking-tight">
                Những câu hỏi thường gặp
              </h2>
            </div>

            <div className="space-y-3.5">
              <div className="p-4 sm:p-5 rounded-2xl bg-neutral-50 border border-neutral-200">
                <h3 className="text-[15px] font-bold text-neutral-900 mb-1">
                  Tôi có cần cài đặt phần mềm vào máy tính không?
                </h3>
                <p className="text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                  Hoàn toàn không. Trọ Hub là nền tảng web trực tuyến hoạt động
                  trên trình duyệt, bạn có thể truy cập mượt mà trên cả điện
                  thoại di động, máy tính bảng hay máy tính để bàn mọi lúc mọi
                  nơi.
                </p>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-neutral-50 border border-neutral-200">
                <h3 className="text-[15px] font-bold text-neutral-900 mb-1">
                  Hệ thống có hỗ trợ tính giá điện theo bậc thang hoặc đơn giá
                  riêng không?
                </h3>
                <p className="text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                  Có. Bạn có thể linh hoạt cấu hình đơn giá điện cố định (ví dụ
                  3.500đ/kWh) hoặc cấu hình giá bậc thang theo quy định nhà nước
                  tùy theo từng khu nhà trọ.
                </p>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-neutral-50 border border-neutral-200">
                <h3 className="text-[15px] font-bold text-neutral-900 mb-1">
                  Người thuê trọ có thể xem hóa đơn và hợp đồng trực tiếp không?
                </h3>
                <p className="text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                  Có. Hệ thống cung cấp cổng thông tin riêng dành cho người thuê
                  trọ để tra cứu chi tiết hóa đơn hàng tháng, lịch sử thanh toán
                  và xem lại hợp đồng thuê nhà dễ dàng.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA SECTION */}
        {!user && (
          <section className="py-14 sm:py-18 bg-neutral-900 text-white relative overflow-hidden">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-5">
              <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight text-white">
                Sẵn sàng hiện đại hóa khu trọ của bạn cùng Trọ Hub?
              </h2>
              <p className="text-neutral-300 text-xs sm:text-sm max-w-2xl mx-auto leading-relaxed">
                Đăng ký tài khoản ngay hôm nay để trải nghiệm toàn bộ tiện ích
                quản lý phòng trọ, xuất hóa đơn thông minh và kết nối người thuê
                nhanh chóng.
              </p>

              <div className="pt-3 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  to="/login"
                  className="px-6 py-3 bg-white text-neutral-900 hover:bg-neutral-100 active:scale-95 font-bold rounded-xl shadow-lg shadow-black/20 text-xs sm:text-sm transition"
                >
                  Đăng ký tài khoản mới
                </Link>

                <Link
                  to="/login"
                  className="px-6 py-3 bg-neutral-800 hover:bg-neutral-700 active:scale-95 border border-neutral-700 text-white font-semibold rounded-xl text-xs sm:text-sm transition"
                >
                  Đăng nhập hệ thống
                </Link>
              </div>
            </div>
          </section>
        )}
      </main>
    </>
  );
}
