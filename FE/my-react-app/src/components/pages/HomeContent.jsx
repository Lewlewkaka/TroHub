import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Search,
  Building,
  Building2,
  Users,
  FileSpreadsheet,
  Zap,
  BarChart3,
  ShieldCheck,
  Clock,
  Check,
  X as CloseIcon,
  Star,
  Crown,
  Quote,
  BadgeCheck,
  MousePointerClick,
  LayoutGrid,
  UserPlus,
  Gauge,
  ReceiptText,
  Home,
  Hotel,
  Network,
  Database,
  RefreshCw,
  Headphones,
} from "lucide-react";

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

const FEATURES = [
  {
    icon: Search,
    title: "Tìm kiếm phòng thông minh",
    desc: "Bộ lọc phòng linh hoạt theo khoảng giá, khu vực, loại phòng và tiện ích (máy lạnh, gác lửng, giờ tự do) giúp người thuê tìm được nơi ở ưng ý nhanh nhất.",
    note: "Bộ lọc chi tiết & trực quan",
  },
  {
    icon: Building,
    title: "Quản lý sơ đồ phòng trọ",
    desc: "Hiển thị trực quan trạng thái từng phòng: đã có người ở, phòng đang trống hay đang bảo trì. Dễ dàng thêm mới, cập nhật giá thuê và thông tin tiện nghi phòng.",
    note: "Phân loại phòng & Trạng thái thời gian thực",
  },
  {
    icon: Users,
    title: "Hồ sơ khách thuê & Tạm trú",
    desc: "Lưu trữ danh sách khách thuê, số điện thoại, CCCD/CMND, ngày chuyển đến và thông tin xe cộ. Hỗ trợ xuất danh sách khai báo tạm trú cho công an khu vực nhanh gọn.",
    note: "Bảo mật hồ sơ cá nhân",
  },
  {
    icon: FileSpreadsheet,
    title: "Hợp đồng thuê & Tiền cọc",
    desc: "Tạo lập và theo dõi thời hạn hợp đồng thuê phòng, quản lý số tiền đặt cọc giữ phòng. Hệ thống tự động nhắc nhở khi hợp đồng sắp hết hạn để chủ động tái ký.",
    note: "Cảnh báo thời hạn hợp đồng",
  },
  {
    icon: Zap,
    title: "Tính tiền điện nước tự động",
    desc: "Nhập số điện, số nước mới hàng tháng, hệ thống tự động trừ chỉ số cũ và nhân đơn giá để ra tổng tiền. Tích hợp các phí dịch vụ như internet, rác, vệ sinh một cách chính xác.",
    note: "Hoá đơn chi tiết & Minh bạch",
  },
  {
    icon: BarChart3,
    title: "Thống kê & Báo cáo doanh thu",
    desc: "Theo dõi biểu đồ dòng tiền theo tháng, danh sách phòng còn nợ tiền thuê, tỷ lệ lấp đầy phòng để chủ trọ nắm rõ tình hình kinh doanh mà không cần tính toán phức tạp.",
    note: "Kiểm soát công nợ tức thì",
  },
];

const BENEFITS = [
  {
    icon: MousePointerClick,
    title: "Dễ sử dụng ngay",
    desc: "Giao diện tối giản, thuần Việt. Chủ trọ dù không thạo công nghệ vẫn có thể thành thạo nhập liệu chỉ sau 10 phút hướng dẫn.",
  },
  {
    icon: LayoutGrid,
    title: "Quản lý tập trung",
    desc: "Quản lý đồng thời nhiều nhà trọ, nhiều tầng và nhiều dãy phòng trên cùng một tài khoản mà không sợ nhầm lẫn số liệu.",
  },
  {
    icon: Clock,
    title: "Tiết kiệm thời gian",
    desc: "Tự động hóa toàn bộ việc tính toán tiền điện, nước, dịch vụ và xuất phiếu thu. Không còn cảnh cộng trừ thủ công mất thời gian.",
  },
  {
    icon: ShieldCheck,
    title: "Minh bạch & An tâm",
    desc: "Người thuê nhận được hóa đơn chi tiết, rõ ràng từng khoản mục giúp xây dựng mối quan hệ tin cậy giữa chủ nhà và khách ở.",
  },
];

const STEPS = [
  {
    icon: UserPlus,
    title: "Tạo tài khoản & chọn gói",
    desc: "Đăng ký tài khoản chủ trọ, chọn gói theo số phòng đang quản lý. Kích hoạt trong vài phút, không cần cài đặt phần mềm.",
  },
  {
    icon: Building2,
    title: "Thiết lập nhà trọ & phòng",
    desc: "Tạo dãy trọ, thêm từng phòng, cấu hình giá thuê, tiền cọc và các khoản phí dịch vụ áp dụng cho khu trọ.",
  },
  {
    icon: Gauge,
    title: "Nhập chỉ số điện nước",
    desc: "Cuối tháng chỉ cần nhập chỉ số mới, hệ thống tự trừ chỉ số cũ, nhân đơn giá và tổng hợp mọi khoản phí.",
  },
  {
    icon: ReceiptText,
    title: "Gửi hoá đơn & thu tiền",
    desc: "Xuất hoá đơn chi tiết cho từng phòng, theo dõi trạng thái thanh toán và gửi nhắc nợ ngay trên hệ thống.",
  },
];

const AUDIENCES = [
  {
    icon: Home,
    title: "Nhà trọ truyền thống",
    desc: "Quản lý vài chục phòng, chốt điện nước hàng tháng, theo dõi công nợ và nhắc nợ gọn gàng trên một màn hình.",
  },
  {
    icon: Building2,
    title: "Chung cư mini",
    desc: "Theo dõi hợp đồng, tiền cọc, phí dịch vụ và tình trạng từng căn hộ độc lập mà không cần nhiều bảng tính.",
  },
  {
    icon: Hotel,
    title: "Căn hộ dịch vụ",
    desc: "Quản lý nhiều toà nhà, nhiều loại phòng và báo cáo doanh thu theo tháng cho từng cơ sở vận hành.",
  },
  {
    icon: Network,
    title: "Chuỗi trọ nhiều chi nhánh",
    desc: "Tập trung dữ liệu nhiều khu trọ trên một tài khoản, kiểm soát hiệu suất và tình trạng phòng từng chi nhánh.",
  },
];

const PLANS = [
  {
    name: "Gói Cơ Bản",
    icon: Star,
    price: "99.000",
    unit: "/ tháng",
    desc: "Phù hợp chủ trọ nhỏ, mới bắt đầu số hoá sổ sách.",
    features: [
      "Tối đa 30 phòng",
      "3 dãy trọ",
      "Quản lý phòng, hợp đồng, hoá đơn",
    ],
  },
  {
    name: "Gói Pro",
    icon: Zap,
    price: "299.000",
    unit: "/ tháng",
    desc: "Cho chủ trọ đang mở rộng quy mô và cần báo cáo chi tiết.",
    features: [
      "Tối đa 50 phòng",
      "5 dãy trọ",
      "Báo cáo doanh thu & nhắc nợ tự động",
    ],
    highlight: true,
    badge: "Phổ biến nhất",
  },
  {
    name: "Gói Enterprise",
    icon: Crown,
    price: "999.000",
    unit: "/ 3 tháng",
    desc: "Dành cho chuỗi trọ và đơn vị vận hành chuyên nghiệp.",
    features: [
      "Tối đa 400 phòng",
      "20 dãy trọ",
      "Đầy đủ tính năng & ưu tiên hỗ trợ",
    ],
  },
];

const COMMITMENTS = [
  {
    icon: Database,
    title: "Dữ liệu tập trung",
    desc: "Phòng, hợp đồng, hoá đơn và lịch sử thanh toán nằm trong một hệ thống duy nhất, không còn thất lạc sổ sách.",
  },
  {
    icon: ShieldCheck,
    title: "Phân quyền rõ ràng",
    desc: "Chủ trọ, người thuê và quản trị viên có quyền truy cập riêng, hạn chế thao tác ngoài phạm vi được phép.",
  },
  {
    icon: RefreshCw,
    title: "Vận hành liên tục",
    desc: "Nền tảng cơ sở dữ liệu quan hệ giúp việc sao lưu, khôi phục và mở rộng dữ liệu thuận lợi khi khu trọ tăng trưởng.",
  },
  {
    icon: Headphones,
    title: "Đồng hành cùng bạn",
    desc: "Hỗ trợ tư vấn chọn gói, cấu hình khu trọ và xử lý vướng mắc trong quá trình sử dụng qua email.",
  },
];

const FAQ_ITEMS = [
  {
    question: "Tôi có cần cài đặt phần mềm vào máy tính không?",
    answer:
      "Hoàn toàn không. Trọ Hub là nền tảng web trực tuyến hoạt động trên trình duyệt, bạn có thể truy cập mượt mà trên cả điện thoại di động, máy tính bảng hay máy tính để bàn mọi lúc mọi nơi.",
  },
  {
    question:
      "Hệ thống có hỗ trợ tính giá điện theo bậc thang hoặc đơn giá riêng không?",
    answer:
      "Có. Bạn có thể linh hoạt cấu hình đơn giá điện cố định (ví dụ 3.500đ/kWh) hoặc cấu hình giá bậc thang theo quy định nhà nước tùy theo từng khu nhà trọ.",
  },
  {
    question: "Người thuê trọ có thể xem hóa đơn và hợp đồng trực tiếp không?",
    answer:
      "Có. Hệ thống cung cấp cổng thông tin riêng dành cho người thuê trọ để tra cứu chi tiết hóa đơn hàng tháng, lịch sử thanh toán và xem lại hợp đồng thuê nhà dễ dàng.",
  },
  {
    question: "Tôi quản lý nhiều dãy trọ thì nên chọn gói nào?",
    answer:
      "Gói Cơ Bản phù hợp khu trọ nhỏ đến 30 phòng. Nếu bạn quản lý nhiều dãy hoặc cần báo cáo doanh thu chi tiết, Gói Pro hỗ trợ đến 50 phòng và 5 dãy trọ. Chuỗi trọ lớn có thể dùng Gói Enterprise với sức chứa 400 phòng và 20 dãy trọ.",
  },
  {
    question: "Hết hạn gói dịch vụ thì dữ liệu của tôi có mất không?",
    answer:
      "Không. Dữ liệu phòng, hợp đồng và hoá đơn vẫn được lưu trên hệ thống. Khi gói hết hạn, các phòng đang hoạt động sẽ tạm đóng để tránh phát sinh ngoài phạm vi gói; mọi thứ được mở lại ngay sau khi bạn gia hạn thành công.",
  },
  {
    question: "Tôi có thể đổi hoặc nâng cấp gói giữa kỳ không?",
    answer:
      "Có. Khi đăng ký gói mới, gói hiện tại sẽ được thay thế và gói mới có hiệu lực ngay. Thời hạn được tính lại từ thời điểm xác nhận, phù hợp khi bạn mở rộng thêm dãy trọ hoặc cần thêm sức chứa phòng.",
  },
  {
    question: "Người thuê có cần tạo tài khoản riêng không?",
    answer:
      "Có. Mỗi người thuê có tài khoản riêng để xem hoá đơn, theo dõi lịch sử thanh toán, tra cứu hợp đồng và gửi yêu cầu hỗ trợ. Tài khoản người thuê cũng có thể dùng để đặt phòng trực tuyến tại các khu trọ đang cho thuê.",
  },
];

const PAGE_TITLE = "Trọ Hub – Quản lý nhà trọ & tìm phòng trọ chuyên nghiệp";
const PAGE_DESCRIPTION =
  "Trọ Hub giúp chủ trọ quản lý phòng, hợp đồng, điện nước và hoá đơn trên một nền tảng duy nhất; giúp người thuê tìm phòng trọ minh bạch, nhanh chóng.";

function upsertMeta(selector, attributes) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement("meta");
    document.head.appendChild(element);
  }
  Object.entries(attributes).forEach(([key, value]) =>
    element.setAttribute(key, value),
  );
}

export default function HomeContent({ user }) {
  useEffect(() => {
    const origin = window.location.origin;

    document.title = PAGE_TITLE;

    upsertMeta('meta[name="description"]', {
      name: "description",
      content: PAGE_DESCRIPTION,
    });
    upsertMeta('meta[name="robots"]', {
      name: "robots",
      content: "index, follow",
    });

    upsertMeta('meta[property="og:type"]', {
      property: "og:type",
      content: "website",
    });
    upsertMeta('meta[property="og:site_name"]', {
      property: "og:site_name",
      content: "Trọ Hub",
    });
    upsertMeta('meta[property="og:title"]', {
      property: "og:title",
      content: PAGE_TITLE,
    });
    upsertMeta('meta[property="og:description"]', {
      property: "og:description",
      content: PAGE_DESCRIPTION,
    });
    upsertMeta('meta[property="og:url"]', {
      property: "og:url",
      content: `${origin}/`,
    });
    upsertMeta('meta[property="og:locale"]', {
      property: "og:locale",
      content: "vi_VN",
    });
    upsertMeta('meta[name="twitter:card"]', {
      name: "twitter:card",
      content: "summary_large_image",
    });
    upsertMeta('meta[name="twitter:title"]', {
      name: "twitter:title",
      content: PAGE_TITLE,
    });
    upsertMeta('meta[name="twitter:description"]', {
      name: "twitter:description",
      content: PAGE_DESCRIPTION,
    });

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", `${origin}/`);

    const structuredData = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          name: "Trọ Hub",
          url: origin,
          logo: `${origin}/Logo_w_bg.png`,
          description: PAGE_DESCRIPTION,
          areaServed: "VN",
        },
        {
          "@type": "WebSite",
          name: "Trọ Hub",
          url: origin,
          inLanguage: "vi-VN",
        },
        {
          "@type": "FAQPage",
          mainEntity: FAQ_ITEMS.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answer,
            },
          })),
        },
      ],
    };

    let script = document.getElementById("home-structured-data");
    if (!script) {
      script = document.createElement("script");
      script.id = "home-structured-data";
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(structuredData);

    return () => {
      script?.remove();
    };
  }, []);

  return (
    <main id="home">
      <section
        aria-labelledby="hero-heading"
        className="relative overflow-hidden pt-10 pb-14 lg:pt-16 lg:pb-20 bg-neutral-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-5">
            <h1
              id="hero-heading"
              className="text-2xl sm:text-3xl lg:text-[40px] font-extrabold text-neutral-900 tracking-tight leading-snug sm:leading-tight animate-fade-up"
              style={{ animationDelay: "80ms" }}
            >
              Quản lý nhà trọ thảnh thơi,
              <br className="hidden sm:inline" /> tìm kiếm phòng trọ dễ dàng
            </h1>

            <p
              className="text-sm sm:text-[15px] text-neutral-600 max-w-2xl mx-auto leading-relaxed animate-fade-up"
              style={{ animationDelay: "160ms" }}
            >
              <strong className="font-semibold text-neutral-900">
                Trọ Hub
              </strong>{" "}
              kết nối chủ trọ và người thuê trên một nền tảng đồng nhất. Tạm
              biệt sổ sách ghi tay, tự động chốt điện nước, quản lý hợp đồng và
              theo dõi hóa đơn chỉ với vài thao tác.
            </p>

            <div
              className="flex flex-wrap items-center justify-center gap-3 pt-1 animate-fade-up"
              style={{ animationDelay: "240ms" }}
            >
              <Link
                to="/pricing"
                title="Xem bảng giá các gói dịch vụ Trọ Hub"
                className="px-5 py-2.5 rounded-md bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-xs sm:text-sm shadow-md transition active:scale-95 flex items-center gap-1.5"
              >
                <span>Bảng giá</span>
                <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
              </Link>
              <a
                href="#features"
                className="px-5 py-2.5 rounded-md bg-white hover:bg-neutral-100 text-neutral-700 border border-neutral-300 font-semibold text-xs sm:text-sm transition"
              >
                Tìm hiểu tính năng
              </a>
            </div>

            <div
              className="pt-6 grid grid-cols-3 gap-2 sm:gap-6 border-t border-neutral-200 max-w-xl mx-auto text-center animate-fade-up"
              style={{ animationDelay: "320ms" }}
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

      <section
        id="about"
        aria-labelledby="about-heading"
        className="py-14 sm:py-20 bg-white border-y border-neutral-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
              Vấn đề &amp; Sứ mệnh
            </p>
            <h2
              id="about-heading"
              className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-neutral-900 tracking-tight"
            >
              Xoá bỏ rào cản sổ sách, nâng cấp trải nghiệm quản lý
            </h2>
            <p className="mt-2.5 text-neutral-600 text-xs sm:text-sm leading-relaxed">
              Việc ghi chép thủ công bằng sổ tay hay bảng tính Excel rời rạc
              thường dẫn đến sai sót số liệu điện nước, thất lạc hợp đồng và tốn
              nhiều công sức đối soát mỗi cuối tháng.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
            <article className="p-5 sm:p-7 rounded-md bg-neutral-100/50 border border-neutral-200 flex flex-col justify-between">
              <div className="space-y-3.5">
                <div className="w-11 h-11 rounded-md bg-neutral-200 text-neutral-700 flex items-center justify-center font-bold text-lg">
                  <CloseIcon
                    aria-hidden="true"
                    className="w-5 h-5 text-neutral-600"
                  />
                </div>
                <h3 className="text-base font-bold text-neutral-900">
                  Quản lý kiểu cũ
                </h3>
                <ul className="space-y-2 text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="text-neutral-400 font-bold"
                    >
                      •
                    </span>
                    <span>
                      Ghi chép sổ sách rườm rà, dễ thất lạc biên nhận và hợp
                      đồng.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="text-neutral-400 font-bold"
                    >
                      •
                    </span>
                    <span>
                      Ghi nhầm số công tơ điện nước dẫn đến tranh cãi với khách
                      thuê.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="text-neutral-400 font-bold"
                    >
                      •
                    </span>
                    <span>
                      Mất hàng giờ mỗi tháng để tự cộng tiền và gửi giấy báo thủ
                      công.
                    </span>
                  </li>
                </ul>
              </div>
              <p className="mt-5 pt-3.5 border-t border-neutral-200 text-[11px] font-medium text-neutral-500">
                Khó mở rộng quy mô khi có nhiều dãy trọ
              </p>
            </article>

            <article className="p-5 sm:p-7 rounded-md bg-neutral-900 text-white border border-neutral-900 flex flex-col justify-between relative shadow-sm">
              <div className="space-y-3.5">
                <div className="w-11 h-11 rounded-md bg-neutral-800 text-white flex items-center justify-center font-bold text-lg">
                  <Check aria-hidden="true" className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-base font-bold text-white">
                  Giải pháp với Trọ Hub
                </h3>
                <ul className="space-y-2 text-xs sm:text-[13px] text-neutral-300 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="text-neutral-400 font-bold"
                    >
                      •
                    </span>
                    <span>
                      Lưu trữ dữ liệu phòng, người thuê, hợp đồng tập trung trên
                      hệ thống.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="text-neutral-400 font-bold"
                    >
                      •
                    </span>
                    <span>
                      Nhập chỉ số điện nước nhanh, tự động tính tổng tiền chính
                      xác 100%.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="text-neutral-400 font-bold"
                    >
                      •
                    </span>
                    <span>
                      Xuất hóa đơn rõ ràng, theo dõi tình trạng thanh toán tức
                      thời.
                    </span>
                  </li>
                </ul>
              </div>
              <p className="mt-5 pt-3.5 border-t border-neutral-800 text-[11px] font-bold text-neutral-300">
                Tiết kiệm đến 90% thời gian vận hành
              </p>
            </article>

            <article className="p-5 sm:p-7 rounded-md bg-neutral-50 border border-neutral-200 flex flex-col justify-between">
              <div className="space-y-3.5">
                <div className="w-11 h-11 rounded-md bg-neutral-200 text-neutral-700 flex items-center justify-center font-bold text-lg">
                  <span aria-hidden="true">★</span>
                </div>
                <h3 className="text-base font-bold text-neutral-900">
                  An tâm cho Người thuê
                </h3>
                <ul className="space-y-2 text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="text-neutral-400 font-bold"
                    >
                      •
                    </span>
                    <span>
                      Dễ dàng tìm kiếm phòng trọ chính xác về giá, vị trí và
                      tiện nghi.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="text-neutral-400 font-bold"
                    >
                      •
                    </span>
                    <span>
                      Hóa đơn hàng tháng minh bạch từng số điện, khối nước và
                      dịch vụ.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="text-neutral-400 font-bold"
                    >
                      •
                    </span>
                    <span>
                      Tra cứu hợp đồng và lịch sử nộp tiền rõ ràng, không lo
                      nhầm lẫn.
                    </span>
                  </li>
                </ul>
              </div>
              <p className="mt-5 pt-3.5 border-t border-neutral-200 text-[11px] font-medium text-neutral-500">
                Giao tiếp văn minh, minh bạch hai chiều
              </p>
            </article>
          </div>
        </div>
      </section>

      <section
        id="features"
        aria-labelledby="features-heading"
        className="py-14 sm:py-20 bg-neutral-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
              Tính năng toàn diện
            </p>
            <h2
              id="features-heading"
              className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-neutral-900 tracking-tight"
            >
              Mọi nghiệp vụ nhà trọ được đơn giản hoá
            </h2>
            <p className="mt-2.5 text-neutral-600 text-xs sm:text-sm leading-relaxed">
              Thiết kế bài bản, bám sát nhu cầu thực tế của các khu trọ, chung
              cư mini và căn hộ dịch vụ tại Việt Nam.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
            {FEATURES.map((feature) => {
              const FeatureIcon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="bg-white rounded-md p-5 sm:p-6 border border-neutral-200 shadow-sm hover:shadow-md transition duration-200 group"
                >
                  <div className="w-11 h-11 rounded-md bg-neutral-100 text-neutral-800 flex items-center justify-center mb-4 group-hover:bg-neutral-900 group-hover:text-white transition duration-200">
                    <FeatureIcon aria-hidden="true" className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-neutral-900 mb-1.5">
                    {feature.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                    {feature.desc}
                  </p>
                  <p className="mt-4 pt-3 border-t border-neutral-100 flex items-center text-[11px] font-semibold text-neutral-800">
                    {feature.note}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="py-14 sm:py-20 bg-white border-y border-neutral-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
              Bắt đầu trong 4 bước
            </p>
            <h2
              id="how-it-works-heading"
              className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-neutral-900 tracking-tight"
            >
              Từ sổ sách thủ công đến vận hành chuyên nghiệp
            </h2>
            <p className="mt-2.5 text-neutral-600 text-xs sm:text-sm leading-relaxed">
              Không cần cài đặt, không cần chuyển đổi phức tạp. Chỉ vài thao tác
              là khu trọ của bạn đã sẵn sàng trên hệ thống.
            </p>
          </header>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map((step, index) => {
              const StepIcon = step.icon;
              return (
                <li
                  key={step.title}
                  className="relative rounded-md border border-neutral-200 bg-neutral-50 p-5 sm:p-6"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-md bg-neutral-900 text-white">
                      <StepIcon aria-hidden="true" className="h-5 w-5" />
                    </div>
                    <span
                      aria-hidden="true"
                      className="text-2xl font-extrabold text-neutral-200"
                    >
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-neutral-900">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                    {step.desc}
                  </p>
                </li>
              );
            })}
          </ol>

          <p className="mt-8 text-center text-[11px] sm:text-xs font-medium text-neutral-500">
            Hoạt động trên trình duyệt máy tính và điện thoại · Dữ liệu đồng bộ
            theo thời gian thực
          </p>
        </div>
      </section>

      <section
        id="audiences"
        aria-labelledby="audiences-heading"
        className="py-14 sm:py-20 bg-neutral-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
              Phù hợp với mọi mô hình
            </p>
            <h2
              id="audiences-heading"
              className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-neutral-900 tracking-tight"
            >
              Một nền tảng, nhiều quy mô vận hành
            </h2>
            <p className="mt-2.5 text-neutral-600 text-xs sm:text-sm leading-relaxed">
              Dù bạn quản lý một dãy trọ nhỏ hay chuỗi căn hộ dịch vụ nhiều chi
              nhánh, Trọ Hub vẫn đáp ứng đúng nhu cầu và giới hạn sử dụng.
            </p>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {AUDIENCES.map((audience) => {
              const AudienceIcon = audience.icon;
              return (
                <article
                  key={audience.title}
                  className="rounded-md border border-neutral-200 bg-white p-5 sm:p-6 shadow-sm hover:shadow-md transition duration-200"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-md bg-neutral-100 text-neutral-800">
                    <AudienceIcon aria-hidden="true" className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-neutral-900">
                    {audience.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                    {audience.desc}
                  </p>
                </article>
              );
            })}
          </div>

          <div className="mt-9 flex justify-center">
            <Link
              to="/pricing"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-neutral-800 hover:text-neutral-950 transition"
            >
              Xem gói phù hợp với quy mô của bạn
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <section
        id="testimonials"
        aria-labelledby="testimonials-heading"
        className="py-14 sm:py-20 bg-white border-y border-neutral-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
              Khách hàng nói về Trọ Hub
            </p>
            <h2
              id="testimonials-heading"
              className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-neutral-900 tracking-tight"
            >
              Được tin dùng bởi chủ trọ, doanh nhân &amp; chuyên gia
            </h2>
            <p className="mt-2.5 text-neutral-600 text-xs sm:text-sm leading-relaxed">
              Hàng trăm chủ nhà và đơn vị vận hành đã chuyển từ sổ sách thủ công
              sang Trọ Hub. Dưới đây là chia sẻ thực tế từ họ.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.name}
                className={`p-5 sm:p-7 rounded-md border flex flex-col justify-between shadow-sm ${
                  item.highlight
                    ? "bg-neutral-900 text-white border-neutral-900"
                    : "bg-neutral-50 text-neutral-900 border-neutral-200"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div
                      className="flex items-center gap-0.5"
                      role="img"
                      aria-label="Đánh giá 5 trên 5 sao"
                    >
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          aria-hidden="true"
                          className={`w-3.5 h-3.5 ${
                            item.highlight
                              ? "fill-white text-white"
                              : "fill-neutral-900 text-neutral-900"
                          }`}
                        />
                      ))}
                    </div>
                    <Quote
                      aria-hidden="true"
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
                    alt={`Ảnh đại diện của ${item.name}`}
                    width="40"
                    height="40"
                    loading="lazy"
                    decoding="async"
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
                        role="img"
                        aria-label="Đã xác thực"
                        className={`w-3.5 h-3.5 shrink-0 ${
                          item.highlight
                            ? "text-neutral-300"
                            : "text-neutral-700"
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
                50+
              </p>
              <p className="text-[11px] sm:text-xs text-neutral-500 font-medium">
                Chủ nhà tin dùng
              </p>
            </div>
            <div
              aria-hidden="true"
              className="hidden sm:block h-8 w-px bg-neutral-200"
            />
            <div>
              <p className="text-lg sm:text-xl font-bold text-neutral-900">
                1.000+
              </p>
              <p className="text-[11px] sm:text-xs text-neutral-500 font-medium">
                Phòng đang quản lý
              </p>
            </div>
            <div
              aria-hidden="true"
              className="hidden sm:block h-8 w-px bg-neutral-200"
            />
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

      <section
        id="benefits"
        aria-labelledby="benefits-heading"
        className="py-14 sm:py-20 bg-neutral-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
              Giá trị thiết thực
            </p>
            <h2
              id="benefits-heading"
              className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-neutral-900 tracking-tight"
            >
              Lý do hơn 50+ chủ nhà chọn Trọ Hub
            </h2>
            <p className="mt-2.5 text-neutral-600 text-xs sm:text-sm leading-relaxed">
              Chúng tôi tập trung vào sự tiện dụng, tốc độ và tính chính xác để
              bạn quản lý nhà trọ một cách nhẹ nhàng nhất.
            </p>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {BENEFITS.map((benefit) => {
              const BenefitIcon = benefit.icon;
              return (
                <article
                  key={benefit.title}
                  className="bg-white p-5 rounded-md border border-neutral-200 shadow-sm text-center sm:text-left space-y-2.5"
                >
                  <div className="w-9 h-9 rounded-md bg-neutral-100 text-neutral-900 flex items-center justify-center font-bold text-base mx-auto sm:mx-0">
                    <BenefitIcon aria-hidden="true" className="w-4 h-4" />
                  </div>
                  <h3 className="text-[15px] font-bold text-neutral-900">
                    {benefit.title}
                  </h3>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    {benefit.desc}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="pricing-preview"
        aria-labelledby="pricing-preview-heading"
        className="py-14 sm:py-20 bg-white border-y border-neutral-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
              Bảng giá minh bạch
            </p>
            <h2
              id="pricing-preview-heading"
              className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-neutral-900 tracking-tight"
            >
              Chọn gói theo số phòng, không phí ẩn
            </h2>
            <p className="mt-2.5 text-neutral-600 text-xs sm:text-sm leading-relaxed">
              Mỗi gói đều bao gồm đầy đủ nghiệp vụ quản lý phòng, hợp đồng và
              hoá đơn. Bạn chỉ trả thêm khi cần thêm sức chứa.
            </p>
          </header>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PLANS.map((plan) => {
              const PlanIcon = plan.icon;
              return (
                <article
                  key={plan.name}
                  className={`relative flex h-full flex-col rounded-md border p-6 sm:p-7 shadow-sm ${
                    plan.highlight
                      ? "bg-neutral-900 text-white border-neutral-900"
                      : "bg-neutral-50 text-neutral-900 border-neutral-200"
                  }`}
                >
                  {plan.badge && (
                    <span className="absolute -top-3 left-6 rounded-full bg-white px-3 py-1 text-[10px] font-bold text-neutral-900 shadow-sm ring-1 ring-black/5">
                      {plan.badge}
                    </span>
                  )}

                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md ${
                        plan.highlight
                          ? "bg-neutral-800 text-white"
                          : "bg-neutral-200 text-neutral-700"
                      }`}
                    >
                      <PlanIcon aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <h3
                      className={`text-base font-bold ${
                        plan.highlight ? "text-white" : "text-neutral-900"
                      }`}
                    >
                      {plan.name}
                    </h3>
                  </div>

                  <p
                    className={`mt-3 text-xs leading-relaxed ${
                      plan.highlight ? "text-neutral-300" : "text-neutral-600"
                    }`}
                  >
                    {plan.desc}
                  </p>

                  <div
                    className={`mt-5 rounded-md border px-4 py-3 ${
                      plan.highlight
                        ? "border-neutral-700 bg-neutral-800/60"
                        : "border-neutral-200 bg-white"
                    }`}
                  >
                    <p
                      className={`text-2xl font-extrabold tracking-tight ${
                        plan.highlight ? "text-white" : "text-neutral-900"
                      }`}
                    >
                      {plan.price} đ
                      <span
                        className={`ml-1 text-xs font-medium tracking-normal ${
                          plan.highlight
                            ? "text-neutral-400"
                            : "text-neutral-500"
                        }`}
                      >
                        {plan.unit}
                      </span>
                    </p>
                  </div>

                  <ul className="mt-5 space-y-2">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className={`flex items-start gap-2 text-xs ${
                          plan.highlight
                            ? "text-neutral-300"
                            : "text-neutral-600"
                        }`}
                      >
                        <Check
                          aria-hidden="true"
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                            plan.highlight
                              ? "text-neutral-300"
                              : "text-neutral-700"
                          }`}
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-6">
                    <Link
                      to="/pricing"
                      className={`inline-flex w-full items-center justify-center gap-1.5 rounded-md px-4 py-2.5 text-xs font-semibold transition ${
                        plan.highlight
                          ? "bg-white text-neutral-900 hover:bg-neutral-100"
                          : "bg-neutral-900 text-white hover:bg-neutral-800"
                      }`}
                    >
                      Xem chi tiết gói
                      <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="mt-8 text-center text-[11px] sm:text-xs text-neutral-500">
            Giá dịch vụ chưa bao gồm VAT · Có thể nâng cấp hoặc gia hạn bất kỳ
            lúc nào
          </p>
        </div>
      </section>

      <section
        id="commitments"
        aria-labelledby="commitments-heading"
        className="py-14 sm:py-20 bg-neutral-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="text-center max-w-3xl mx-auto mb-12">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
              Cam kết vận hành
            </p>
            <h2
              id="commitments-heading"
              className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-neutral-900 tracking-tight"
            >
              An tâm khi đưa toàn bộ dữ liệu lên Trọ Hub
            </h2>
            <p className="mt-2.5 text-neutral-600 text-xs sm:text-sm leading-relaxed">
              Chúng tôi xây dựng nền tảng theo hướng tập trung, rõ quyền và dễ
              mở rộng để đồng hành cùng bạn trong thời gian dài.
            </p>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {COMMITMENTS.map((commitment) => {
              const CommitmentIcon = commitment.icon;
              return (
                <article
                  key={commitment.title}
                  className="rounded-md border border-neutral-200 bg-white p-5 sm:p-6 shadow-sm"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-md bg-neutral-100 text-neutral-800">
                    <CommitmentIcon aria-hidden="true" className="h-5 w-5" />
                  </div>
                  <h3 className="text-[15px] font-bold text-neutral-900">
                    {commitment.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-neutral-600 leading-relaxed">
                    {commitment.desc}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="py-14 sm:py-20 bg-white border-b border-neutral-200"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="text-center mb-10">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2">
              Giải đáp thắc mắc
            </p>
            <h2
              id="faq-heading"
              className="text-xl sm:text-2xl font-extrabold text-neutral-900 tracking-tight"
            >
              Những câu hỏi thường gặp
            </h2>
          </header>

          <div className="space-y-3.5">
            {FAQ_ITEMS.map((item) => (
              <article
                key={item.question}
                className="p-4 sm:p-5 rounded-md bg-neutral-50 border border-neutral-200"
              >
                <h3 className="text-[15px] font-bold text-neutral-900 mb-1">
                  {item.question}
                </h3>
                <p className="text-xs sm:text-[13px] text-neutral-600 leading-relaxed">
                  {item.answer}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {!user && (
        <section
          aria-labelledby="cta-heading"
          className="py-14 sm:py-18 bg-neutral-900 text-white relative overflow-hidden"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-5">
            <h2
              id="cta-heading"
              className="text-xl sm:text-3xl font-extrabold tracking-tight text-white"
            >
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
                className="px-6 py-3 bg-white text-neutral-900 hover:bg-neutral-100 active:scale-95 font-bold rounded-md shadow-lg shadow-black/20 text-xs sm:text-sm transition"
              >
                Đăng ký tài khoản mới
              </Link>

              <Link
                to="/login"
                className="px-6 py-3 bg-neutral-800 hover:bg-neutral-700 active:scale-95 border border-neutral-700 text-white font-semibold rounded-md text-xs sm:text-sm transition"
              >
                Đăng nhập hệ thống
              </Link>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
