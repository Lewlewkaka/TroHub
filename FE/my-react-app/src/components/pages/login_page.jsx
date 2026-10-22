import React, { useState, useEffect } from 'react';
import apiClient from '../services/api'; // Móc nối với FastAPI

export default function LoginPage({ onLogin }) {
  const [isActive, setIsActive] = useState(true);
  const [errorMsg, setErrorMsg] = useState(""); // State mới: Hiển thị lỗi từ Backend
  const [isDarkMode, setIsDarkMode] = useState(false); // State quản lý Dark Mode

  // Khôi phục dark mode từ localStorage khi mount và áp dụng class lên <html>
  useEffect(() => {
    const saved = localStorage.getItem("darkMode");
    const isSavedDark = saved === "true";
    setIsDarkMode(isSavedDark);
    if (isSavedDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  // State form Đăng nhập
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // State form Đăng ký
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regRole, setRegRole] = useState("TENANT");

  // 1. XỬ LÝ ĐĂNG NHẬP (GỌI API)
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    try {
      const response = await apiClient.post('/auth/login', {
        email: loginEmail,
        password: loginPassword
      });

      if (onLogin) {
        onLogin(response.data);
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.detail || "Đăng nhập thất bại. Vui lòng thử lại!");
    }
  };

  // 2. XỬ LÝ ĐĂNG KÝ (GỌI API)
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    try {
      await apiClient.post('/auth/register', {
        name: regName,
        email: regEmail,
        password: regPassword,
        role: regRole 
      });

      if (regRole === "LANDLORD") {
        alert("Đăng ký thành công! Tài khoản chủ trọ cần chờ hệ thống duyệt.");
        setRegName(""); setRegEmail(""); setRegPassword("");
        setIsActive(false);
        return;
      }

      const loginRes = await apiClient.post('/auth/login', {
        email: regEmail,
        password: regPassword,
      });

      if (onLogin) {
        onLogin(loginRes.data);
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.detail || "Đăng ký thất bại. Email có thể đã tồn tại!");
    }
  };

  return (
    // Bọc thêm class `dark` dựa trên state isDarkMode để kích hoạt Tailwind Darkmode
    <div className={`${isDarkMode ? 'dark' : ''} w-full h-screen`}>
      <div className="relative flex h-screen w-full items-center justify-center bg-gradient-to-r from-slate-50 to-neutral-100 dark:from-neutral-950 dark:to-neutral-900 transition-colors duration-200">
        
        {/* LOGO - Đưa lên góc trái (Ô màu xanh) */}
        <a href='#' className="absolute top-2 left-2 p-1 z-50 cursor-pointer">
          <p className="text-xl text-zinc-800 dark:text-white transition-colors">
            Trọ<b className="font-bold">Hub</b>
          </p>
        </a>

        {/* NÚT DARK MODE - Đưa lên góc phải (Ô màu vàng) */}
        <button
          onClick={() => {
            const next = !isDarkMode;
            setIsDarkMode(next);
            localStorage.setItem("darkMode", String(next));
            if (next) {
              document.documentElement.classList.add("dark");
            } else {
              document.documentElement.classList.remove("dark");
            }
          }}
          className="absolute top-2 w-7 h-7 right-3 z-50 flex items-center justify-center rounded-full bg-white dark:bg-neutral-800 shadow-sm hover:scale-110 transition-all duration-300 border border-gray-200 dark:border-neutral-700"
          title="Bật/Tắt Dark Mode"
        >
          {isDarkMode ? (
            // Icon Mặt trời (Sáng)
            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.364-6.364l-1.414 1.414M7.05 17.05l-1.414 1.414M16.95 17.05l1.414 1.414M7.05 6.95L5.636 5.536M12 15a3 3 0 100-6 3 3 0 000 6z" />
            </svg>
          ) : (
            // Icon Mặt trăng (Tối)
            <svg className="w-3 h-3 text-gray-700" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>

        <div className={`relative min-h-[480px] w-[768px] max-w-full overflow-hidden rounded-[30px] bg-white dark:bg-neutral-900 shadow-[0_5px_15px_rgba(0,0,0,0.35)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.8)] border border-transparent dark:border-neutral-800`}>
          {/* FORM ĐĂNG KÝ */}
          <div className={`absolute top-0 h-full w-1/2 left-0 transition-all duration-600 ease-in-out ${
            isActive ? 'translate-x-full opacity-100 z-50 animate-[move_0.6s]' : 'opacity-0 z-10'}`}>

            <form onSubmit={handleRegisterSubmit} className="flex h-full flex-col items-center justify-center bg-white dark:bg-neutral-900 px-10 text-center">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Tạo tài khoản</h1>
              
              {/* Hiển thị lỗi đăng ký */}
              {errorMsg && isActive && <p className="text-red-500 text-xs mt-2">{errorMsg}</p>}

              <input type="text" placeholder="Họ và tên" value={regName} onChange={(e) => setRegName(e.target.value)} required
                className="my-2 w-full rounded-lg bg-[#eee] dark:bg-neutral-800 text-gray-800 dark:text-gray-100 px-4 py-2.5 text-xs outline-none focus:ring-2 focus:ring-zinc-700 "
              />
              <input type="email" placeholder="Email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} required
                className="my-2 w-full rounded-lg bg-[#eee] dark:bg-neutral-800 text-gray-800 dark:text-gray-100 px-4 py-2.5 text-xs outline-none focus:ring-2 focus:ring-zinc-700 "
              />
              <input type="password" placeholder="Mật khẩu" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} required
                className="my-2 w-full rounded-lg bg-[#eee] dark:bg-neutral-800 text-gray-800 dark:text-gray-100 px-4 py-2.5 text-xs outline-none focus:ring-2 focus:ring-zinc-700 "
              />
              
              {/* THÊM DROPDOWN CHỌN ROLE */}
              <select 
                value={regRole} 
                onChange={(e) => setRegRole(e.target.value)}
                className="my-2 w-full rounded-lg bg-[#eee] dark:bg-neutral-800 text-gray-800 dark:text-gray-100 px-4 py-2.5 text-xs outline-none focus:ring-2 focus:ring-zinc-700 cursor-pointer"
              >
                <option value="TENANT">Người thuê trọ</option>
                <option value="LANDLORD">Chủ trọ</option>
              </select>

              <button type="submit" className="mt-2.5 cursor-pointer rounded-lg border border-transparent bg-gradient-to-r from-zinc-800 to-zinc-900 px-11 py-2.5 text-xs font-semibold uppercase tracking-[0.5px] text-white transition active:scale-95 shadow-md shadow-slate-500/20 hover:scale-110 dark:from-neutral-800 dark:to-neutral-900">
                Đăng Ký
              </button>
            </form>
          </div>

          {/* FORM ĐĂNG NHẬP */}
          <div className={`absolute top-0 h-full w-1/2 left-0 z-20 transition-all duration-600 ease-in-out ${
            isActive ? 'translate-x-full' : '' }`}>

            <form onSubmit={handleLoginSubmit} className="flex h-full flex-col items-center justify-center bg-white dark:bg-neutral-900 px-10 text-center">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Đăng nhập</h1>
              
              {/* Hiển thị lỗi đăng nhập */}
              {errorMsg && !isActive && <p className="text-red-500 text-xs mt-2">{errorMsg}</p>}

              <input type="email" placeholder="Email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required
                className="my-2 w-full rounded-lg bg-[#eee] dark:bg-neutral-800 text-gray-800 dark:text-gray-100 px-4 py-2.5 text-xs outline-none focus:ring-2 focus:ring-zinc-700 "
              />
              <input type="password" placeholder="Mật khẩu" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required
                className="my-2 w-full rounded-lg bg-[#eee] dark:bg-neutral-800 text-gray-800 dark:text-gray-100 px-4 py-2.5 text-xs outline-none focus:ring-2 focus:ring-zinc-700 "
              />
              <a href="#" className="my-2 text-xs text-[#333] dark:text-neutral-400 no-underline hover:underline">Bạn quên mật khẩu?</a>
              <button type="submit" className="mt-2 cursor-pointer rounded-lg border border-transparent bg-gradient-to-r from-zinc-800 to-zinc-900 px-11 py-2.5 text-xs font-semibold uppercase tracking-[0.5px] text-white transition active:scale-95 shadow-md shadow-slate-500/20 hover:scale-110 dark:from-neutral-800 dark:to-neutral-900">
                Đăng Nhập
              </button>
            </form>
          </div>

          {/* OVERLAY TRUYỀN CHUYỂN ĐỘNG (GIỮ NGUYÊN) */}
          <div className={`absolute top-0 left-1/2 h-full w-1/2 overflow-hidden transition-all duration-600 ease-in-out z-[1000] ${ isActive ? '-translate-x-full rounded-r-[150px] rounded-l-none' : 'rounded-l-[150px] rounded-r-none'}`}>
              <div className={`relative -left-full h-full w-[200%] bg-gradient-to-r from-zinc-900 to-zinc-900 dark:from-neutral-800 dark:to-neutral-950 boder dark:shadow-sm text-white transition-all duration-600 ease-in-out ${
                        isActive ? 'translate-x-1/2' : 'translate-x-0'}`}>
              
                <div className={`absolute top-0 flex h-full w-1/2 flex-col items-center justify-center px-8 text-center transition-all duration-600 ease-in-out ${
                        isActive ? 'translate-x-0' : '-translate-x-[200%]'}`}>
                    <h1 className="text-2xl font-bold">Chào Mừng Quay Lại!</h1>
                    <p className="my-5 text-sm leading-5 tracking-[0.3px]">Nếu đã sở hữu tài khoản, hãy đăng nhập để sử dụng đầy đủ các tính năng</p>
                    <button type="button" onClick={() => {setIsActive(false); setErrorMsg("");}} className="mt-2.5 cursor-pointer rounded-lg border border-white bg-transparent px-11 py-2.5 text-xs font-semibold uppercase tracking-[0.5px] text-white transition active:scale-95">
                        Đăng nhập
                    </button>
                </div>

                <div className={`absolute top-0 right-0 flex h-full w-1/2 flex-col items-center justify-center px-8 text-center transition-all duration-600 ease-in-out ${
                            isActive ? 'translate-x-[200%]' : 'translate-x-0'}`}>
                    <h1 className="text-2xl font-bold">Xin Chào, Bạn Mới!</h1>
                    <p className="my-5 text-sm leading-5 tracking-[0.3px]">Nếu bạn chưa có tài khoản, hãy đăng ký để sử dụng các tính năng của TrọHub</p>
                    <button type="button" onClick={() => {setIsActive(true); setErrorMsg("");}} className="mt-2.5 cursor-pointer rounded-lg border border-white bg-transparent px-11 py-2.5 text-xs font-semibold uppercase tracking-[0.5px] text-white transition active:scale-95">
                        Đăng ký
                    </button>
                </div>

              </div>
          </div>

        </div>
      </div>
    </div>
  );
}