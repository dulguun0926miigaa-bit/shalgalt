import PageHeader from "../components/PageHeader";
import { roleLabels } from "../constants/roles";
import { useAuth } from "../hooks/useAuth";

// Profile page нь AuthContext-д байгаа current user мэдээллийг харуулна.
export default function Profile() {
  const { user } = useAuth();

  return (
    <>
      <PageHeader eyebrow="Profile" title="Хэрэглэгчийн профайл" description="Session мэдээлэл AuthContext болон localStorage-д хадгалагдана." />
      <section className="panel profile-panel">
        <div><span>Нэр</span><strong>{user.name}</strong></div>
        <div><span>Имэйл</span><strong>{user.email}</strong></div>
        <div><span>Роль</span><strong>{roleLabels[user.role]}</strong></div>
        <div><span>Төлөв</span><strong>{user.active ? "Идэвхтэй" : "Идэвхгүй"}</strong></div>
      </section>
    </>
  );
}
