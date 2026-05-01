import { BookOpen, GraduationCap, LayoutDashboard, LogOut, Shield, UserRound } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { ROLES, roleLabels } from "../constants/roles";
import { useAuth } from "../hooks/useAuth";

// AppLayout нь нэвтэрсэн хэрэглэгчийн бүх page дээр харагдах sidebar layout.
export default function AppLayout() {
  // user нь menu-г role-оор filter хийхэд, logout нь session цэвэрлэхэд хэрэгтэй.
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Navigation item бүр role жагсаалттай. Дараа нь current user.role-оор filter хийнэ.
  const links = [
    { to: "/dashboard", label: "Самбар", icon: LayoutDashboard, roles: [ROLES.ADMIN, ROLES.TEACHER, ROLES.STUDENT] },
    { to: "/courses", label: "Хичээл", icon: BookOpen, roles: [ROLES.ADMIN, ROLES.TEACHER, ROLES.STUDENT] },
    { to: "/grades", label: "Дүн", icon: GraduationCap, roles: [ROLES.ADMIN, ROLES.TEACHER, ROLES.STUDENT] },
    { to: "/admin/users", label: "Хэрэглэгч", icon: Shield, roles: [ROLES.ADMIN] },
    { to: "/profile", label: "Профайл", icon: UserRound, roles: [ROLES.ADMIN, ROLES.TEACHER, ROLES.STUDENT] }
  ].filter((item) => item.roles.includes(user.role));

  // Logout дарахад session цэвэрлээд login page руу шилжүүлнэ.
  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">L</div>
          <div>
            <strong>LMS</strong>
            <span>React Exam</span>
          </div>
        </div>

        <nav className="nav-list">
          {/* Role-д зөвшөөрөгдсөн menu item-уудыг render хийж байна. */}
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink key={link.to} to={link.to} className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
                <Icon size={18} />
                {link.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="user-chip">
            <strong>{user.name}</strong>
            <span>{roleLabels[user.role]}</span>
          </div>
          <button className="icon-text danger" onClick={handleLogout}>
            <LogOut size={18} />
            Гарах
          </button>
        </div>
      </aside>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
