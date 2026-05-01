import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

// useAuth нь AuthContext-ийг шууд ашиглахыг хялбарчилсан custom hook.
// Component бүр useContext(AuthContext) гэж бичихийн оронд useAuth() гэж богино хэрэглэнэ.
export function useAuth() {
  const context = useContext(AuthContext);
  // Provider гаднаас дуудвал алдааг эрт илрүүлэх хамгаалалт.
  if (!context) {
    throw new Error("useAuth нь AuthProvider дотор ашиглагдах ёстой.");
  }
  return context;
}
