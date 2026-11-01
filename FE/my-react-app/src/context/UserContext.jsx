import React, {
  createContext,
  useState,
  useEffect,
  useCallback,
  useContext,
  useMemo,
  useRef,
} from "react";
import api from "../components/util/api";

// Key lưu user trong localStorage (dùng chung với App.jsx và api.js)
const STORAGE_KEY = "trohub_user";

// Đọc user từ localStorage an toàn: JSON hỏng thì trả null chứ không crash app
function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Ghi user xuống localStorage, luôn giữ lại access_token cũ
function writeStoredUser(user) {
  if (!user) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  try {
    const stored = readStoredUser() || {};
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...stored, ...user }));
  } catch {
    // localStorage bị chặn / đầy -> bỏ qua, không làm sập app
  }
}

// Giá trị mặc định: nhờ vậy useUser() bên ngoài Provider không bị undefined
const defaultValue = {
  user: null,
  loading: true,
  setUser: () => {},
  refreshUser: async () => null,
};

const UserContext = createContext(defaultValue);

export function UserProvider({ children }) {
  // Khởi tạo ngay từ localStorage -> Header/Sidebar có user ngay, không bị nháy "guest"
  const [user, setUserState] = useState(readStoredUser);
  const [loading, setLoading] = useState(() =>
    Boolean(readStoredUser()?.access_token),
  );

  // Giữ bản mới nhất của user để setUser nhận cả giá trị lẫn hàm (prev => ...)
  const userRef = useRef(user);

  // setUser dùng chung: cập nhật state + localStorage cùng lúc
  const setUser = useCallback((nextUser) => {
    const nextValue =
      typeof nextUser === "function" ? nextUser(userRef.current) : nextUser;
    userRef.current = nextValue;
    setUserState(nextValue);
    writeStoredUser(nextValue);
  }, []);

  // Gọi lại /api/user/me để đồng bộ (dùng sau khi sửa hồ sơ, hoặc sau khi login)
  const refreshUser = useCallback(async () => {
    const stored = readStoredUser();

    // Chưa đăng nhập (không có token) -> không gọi API
    if (!stored?.access_token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    setLoading(true);
    try {
      const data = await api.get("/api/user/me");
      const profile = data?.user ? { ...data.user, ...data } : data;
      // stored đứng sau prev để giữ access_token; data đứng cuối để lấy dữ liệu mới
      setUser((prev) => ({ ...prev, ...stored, ...profile }));
      return data;
    } catch (err) {
      console.error("Lỗi lấy thông tin user:", err.message);
      // Không xóa user cũ -> app vẫn coi là đã đăng nhập, chỉ là data hơi cũ
      if (!userRef.current) setUser(stored);
      return null;
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  // Fetch 1 lần khi app mount (chỉ khi đã có token)
  useEffect(() => {
    if (readStoredUser()?.access_token) {
      // oxlint-disable-next-line react/set-state-in-effect -- fetch dữ liệu từ API là việc hợp lệ trong effect
      refreshUser();
    }
  }, [refreshUser]);

  const value = useMemo(
    () => ({ user, loading, setUser, refreshUser }),
    [user, loading, setUser, refreshUser],
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

// oxlint-disable-next-line react/only-export-components -- hook đi kèm Provider trong cùng file là pattern chuẩn của Context
export const useUser = () => useContext(UserContext);
