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

const STORAGE_KEY = "trohub_user";

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStoredUser(user) {
  if (!user) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  try {
    const stored = readStoredUser() || {};
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...stored, ...user }));
  } catch {
  }
}

const defaultValue = {
  user: null,
  loading: true,
  setUser: () => {},
  refreshUser: async () => null,
};

const UserContext = createContext(defaultValue);

export function UserProvider({ children }) {
  const [user, setUserState] = useState(readStoredUser);
  const [loading, setLoading] = useState(() =>
    Boolean(readStoredUser()?.access_token),
  );

  const userRef = useRef(user);

  const setUser = useCallback((nextUser) => {
    const nextValue =
      typeof nextUser === "function" ? nextUser(userRef.current) : nextUser;
    userRef.current = nextValue;
    setUserState(nextValue);
    writeStoredUser(nextValue);
  }, []);

  const refreshUser = useCallback(async () => {
    const stored = readStoredUser();

    if (!stored?.access_token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    setLoading(true);
    try {
      const data = await api.get("/api/user/me");
      const profile = data?.user ? { ...data.user, ...data } : data;
      setUser((prev) => ({ ...prev, ...stored, ...profile }));
      return data;
    } catch (err) {
      console.error("Lỗi lấy thông tin user:", err.message);
      if (!userRef.current) setUser(stored);
      return null;
    } finally {
      setLoading(false);
    }
  }, [setUser]);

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
