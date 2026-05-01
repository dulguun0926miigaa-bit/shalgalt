// StatusMessage нь loading, error, empty state-үүдийг page бүрт нэг ижил байдлаар харуулна.
export default function StatusMessage({ loading, error, empty }) {
  if (loading) {
    return <div className="status-box">Ачааллаж байна...</div>;
  }
  if (error) {
    return <div className="status-box error">{error}</div>;
  }
  if (empty) {
    return <div className="status-box">Мэдээлэл олдсонгүй.</div>;
  }
  return null;
}
