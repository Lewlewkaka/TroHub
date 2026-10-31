import React, { createContext, useState, useEffect, useContext } from "react";
import api from "../util/api";

const UserContext = createContext();

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch 1 lần duy nhất khi web vừa load
  useEffect(() => {
    const fetchMe = async () => {
      try {
        const data = await api.get("/api/user/me");
        setUser(data);
        // Cập nhật lại localStorage cho đồng bộ
        const local = JSON.parse(localStorage.getItem("trohub_user") || "{}");
        localStorage.setItem(
          "trohub_user",
          JSON.stringify({ ...local, ...data }),
        );
      } catch (err) {
        console.error("Lỗi lấy thông tin user", err);
      } finally {
        setLoading(false);
      }
    };

    // Chỉ fetch nếu có token (đã đăng nhập)
    const token = JSON.parse(localStorage.getItem("trohub_user"))?.access_token;
    if (token) fetchMe();
    else setLoading(false);
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser, loading }}>
      {children}
    </UserContext.Provider>
  );
}

// Hook custom để dùng cho nhanh
export const useUser = () => useContext(UserContext);
