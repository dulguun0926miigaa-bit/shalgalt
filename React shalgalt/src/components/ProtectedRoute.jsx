import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

// ProtectedRoute нь login болон role permission шалгах route guard component.
export default function ProtectedRoute({ allowedRoles }) {
  // AuthContext-оос одоогийн user болон loading state авна.
  const { user, loading } = useAuth();
  // location нь login руу redirect хийсний дараа өмнөх path руу буцаахад хэрэглэгдэнэ.
  const location = useLocation();

  // Session сэргээж байх үед route шийдвэр гаргахгүй, loading UI харуулна.
  if (loading) {
    return <div className="screen-message">Ачааллаж байна...</div>;
  }

  // User байхгүй бол protected page үзэх эрхгүй тул login руу явуулна.
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // allowedRoles өгөгдсөн бөгөөд user.role дотор нь байхгүй бол unauthorized page руу явна.
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Бүх шалгалт давсан бол nested child route-ийг render хийнэ.
  return <Outlet />;
}
