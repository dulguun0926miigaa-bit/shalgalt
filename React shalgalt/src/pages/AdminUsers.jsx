import PageHeader from "../components/PageHeader";
import StatusMessage from "../components/StatusMessage";
import { ROLES, roleLabels } from "../constants/roles";
import { api } from "../api/client";
import { useAuth } from "../hooks/useAuth";
import { useFetch } from "../hooks/useFetch";

// AdminUsers page нь зөвхөн ADMIN role-д нээлттэй хэрэглэгчийн удирдлагын дэлгэц.
export default function AdminUsers() {
  const { user, updateSessionUser } = useAuth();
  // Бүх хэрэглэгчийг JSON Server-ээс татна.
  const users = useFetch("/users");

  // Role эсвэл active state өөрчлөхөд PATCH request явуулна.
  async function updateUser(id, patch) {
    const updated = await api.patch(`/users/${id}`, patch);
    // Хэрэв admin өөрийн мэдээллийг өөрчилсөн бол localStorage session-ийг мөн шинэчилнэ.
    if (id === user.id) {
      updateSessionUser(updated);
    }
    users.refetch();
  }

  // User устгах admin action. Өөрийгөө устгах button disabled байгаа.
  async function deleteUser(id) {
    await api.delete(`/users/${id}`);
    users.refetch();
  }

  return (
    <>
      <PageHeader eyebrow="Admin" title="Хэрэглэгчийн удирдлага" description="Role өөрчлөх, идэвхгүй болгох, устгах." />
      <StatusMessage loading={users.loading} error={users.error} />
      <section className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Нэр</th>
              <th>Имэйл</th>
              <th>Роль</th>
              <th>Төлөв</th>
              <th>Үйлдэл</th>
            </tr>
          </thead>
          <tbody>
            {users.data.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.email}</td>
                <td>
                  <select value={item.role} onChange={(event) => updateUser(item.id, { role: event.target.value })}>
                    {Object.values(ROLES).map((role) => <option key={role} value={role}>{roleLabels[role]}</option>)}
                  </select>
                </td>
                <td>{item.active ? "Идэвхтэй" : "Идэвхгүй"}</td>
                <td className="action-cell">
                  <button className="secondary-button" onClick={() => updateUser(item.id, { active: !item.active })}>
                    {item.active ? "Идэвхгүй" : "Идэвхтэй"}
                  </button>
                  <button className="secondary-button danger" onClick={() => deleteUser(item.id)} disabled={item.id === user.id}>
                    Устгах
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
