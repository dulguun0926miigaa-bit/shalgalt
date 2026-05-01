import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api/client";
import { ROLES } from "../constants/roles";

// AuthContext нь login хийсэн user болон auth action-уудыг бүх app-д тараана.
export const AuthContext = createContext(null);

// localStorage key-г constant болгосноор session хадгалах нэр нэг л газар байна.
const SESSION_KEY = "lms_session_user";

// AuthProvider нь main.jsx дээр app-ийг бүрж, бүх child component-д auth state өгдөг.
export function AuthProvider({ children }) {
  // user нь login хийсэн хэрэглэгчийн object. null байвал нэвтрээгүй гэсэн үг.
  const [user, setUser] = useState(null);
  // loading нь localStorage-оос session сэргээж дуусаагүй үеийг илэрхийлнэ.
  const [loading, setLoading] = useState(true);

  // App эхлэхэд localStorage-оос өмнөх session байгаа эсэхийг шалгана.
  useEffect(() => {
    const saved = localStorage.getItem(SESSION_KEY);
    if (saved) {
      setUser(JSON.parse(saved));
    }
    // Session шалгалт дууссан тул route guard шийдвэр гаргаж болно.
    setLoading(false);
  }, []);

  // login function useCallback-той байгаа нь Provider value тогтвортой байх, unnecessary render багасгах зорилготой.
  const login = useCallback(async (email, password) => {
    // JSON Server demo тул email-ээр хэрэглэгчээ авчраад password-ийг client талд шалгаж байна.
    const users = await api.get(`/users?email=${encodeURIComponent(email)}`);
    const found = users.find((item) => item.password === password && item.active);

    if (!found) {
      throw new Error("Имэйл, нууц үг буруу эсвэл хэрэглэгч идэвхгүй байна.");
    }

    // Амжилттай login бол user-ийг localStorage болон React state хоёрт хадгална.
    localStorage.setItem(SESSION_KEY, JSON.stringify(found));
    setUser(found);
    return found;
  }, []);

  // register нь шинэ хэрэглэгч үүсгээд шууд login session болгоно.
  const register = useCallback(async ({ name, email, password, role }) => {
    // Давхардсан email байгаа эсэхийг эхлээд шалгаж байна.
    const existing = await api.get(`/users?email=${encodeURIComponent(email)}`);
    if (existing.length) {
      throw new Error("Энэ имэйлээр бүртгэл үүссэн байна.");
    }

    // JSON Server рүү шинэ user object POST хийж байна.
    const created = await api.post("/users", {
      id: crypto.randomUUID(),
      name,
      email,
      password,
      role: role || ROLES.STUDENT,
      active: true,
      createdAt: new Date().toISOString().slice(0, 10)
    });

    // Register амжилттай бол user дахин login хийх шаардлагагүй.
    localStorage.setItem(SESSION_KEY, JSON.stringify(created));
    setUser(created);
    return created;
  }, []);

  // logout нь session-ийг browser болон React state-ээс цэвэрлэнэ.
  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  // Admin өөрийн user object-ийг өөрчилсөн үед local session-ийг sync хийх helper.
  const updateSessionUser = useCallback((nextUser) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  // useMemo нь Provider value object render бүрт шинээр үүсэхээс сэргийлнэ.
  const value = useMemo(
    () => ({ user, loading, isAuthenticated: Boolean(user), login, register, logout, updateSessionUser }),
    [user, loading, login, register, logout, updateSessionUser]
  );

  // children гэдэг нь App component болон бүх route/page-ууд.
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
