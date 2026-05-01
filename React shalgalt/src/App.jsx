import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import { ROLES } from "./constants/roles";
import AdminUsers from "./pages/AdminUsers";
import Assignments from "./pages/Assignments";
import CourseDetail from "./pages/CourseDetail";
import Courses from "./pages/Courses";
import Dashboard from "./pages/Dashboard";
import Grades from "./pages/Grades";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Register from "./pages/Register";
import Unauthorized from "./pages/Unauthorized";

// App.jsx нь route tree-г нэг газар тодорхойлдог root component.
export default function App() {
  return (
    <Routes>
      {/* Root URL орж ирвэл dashboard руу redirect хийнэ. */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      {/* Login/register/unauthorized нь public route тул auth guard шаардлагагүй. */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Эндээс доош бүх route login шаарддаг. */}
      <Route element={<ProtectedRoute />}>
        {/* AppLayout нь sidebar болон content area-г shared layout болгож өгнө. */}
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          {/* Course/assignment/grade route-ууд бүх role-д нээлттэй боловч UI нь role-оос хамаарна. */}
          <Route element={<ProtectedRoute allowedRoles={[ROLES.TEACHER, ROLES.STUDENT, ROLES.ADMIN]} />}>
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:id" element={<CourseDetail />} />
            <Route path="/courses/:id/assignments" element={<Assignments />} />
            <Route path="/grades" element={<Grades />} />
          </Route>
          {/* Admin users route зөвхөн ADMIN role-д зөвшөөрөгдөнө. */}
          <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
            <Route path="/admin/users" element={<AdminUsers />} />
          </Route>
        </Route>
      </Route>

      {/* Танихгүй route орвол dashboard руу буцаана. */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
