import { useCallback, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import { ROLES } from "../constants/roles";
import { useAuth } from "../hooks/useAuth";

// Register page нь шинэ хэрэглэгч үүсгээд шууд session-д оруулна.
export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  // Шинэ хэрэглэгчийн default role нь STUDENT.
  const [form, setForm] = useState({ name: "", email: "", password: "", role: ROLES.STUDENT });
  const [error, setError] = useState("");

  // Controlled input-уудын value-г state-тэй sync хийдэг handler.
  const handleChange = useCallback((event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }, []);

  // Register амжилттай бол dashboard руу redirect хийнэ.
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    try {
      await register(form);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <AuthCard title="Бүртгүүлэх" subtitle="Шинэ хэрэглэгч session localStorage-д хадгалагдана.">
      <form className="form" onSubmit={handleSubmit}>
        <label>Нэр<input name="name" value={form.name} onChange={handleChange} required /></label>
        <label>Имэйл<input name="email" value={form.email} onChange={handleChange} type="email" required /></label>
        <label>Нууц үг<input name="password" value={form.password} onChange={handleChange} type="password" minLength="4" required /></label>
        <label>
          Роль
          <select name="role" value={form.role} onChange={handleChange}>
            <option value={ROLES.STUDENT}>Сурагч</option>
            <option value={ROLES.TEACHER}>Багш</option>
          </select>
        </label>
        {error ? <div className="form-error">{error}</div> : null}
        <button className="primary-button" type="submit">Бүртгүүлэх</button>
      </form>
      <p className="auth-link">Бүртгэлтэй юу? <Link to="/login">Нэвтрэх</Link></p>
    </AuthCard>
  );
}
