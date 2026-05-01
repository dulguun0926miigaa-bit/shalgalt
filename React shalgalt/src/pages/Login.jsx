import { useCallback, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import { useAuth } from "../hooks/useAuth";

// Login page нь хэрэглэгчийн email/password авч AuthContext.login function дуудна.
export default function Login() {
  // login function нь AuthProvider-оос ирж байгаа auth action.
  const { login } = useAuth();
  const navigate = useNavigate();
  // location.state.from нь protected route-оос login руу redirect хийхэд хадгалагдсан өмнөх route.
  const location = useLocation();
  // useRef ашиглан login алдаа гарвал email input дээр focus буцаана.
  const emailRef = useRef(null);
  // form state нь controlled input-уудын утгыг хадгална.
  const [form, setForm] = useState({ email: "teacher@lms.mn", password: "123456" });
  const [error, setError] = useState("");

  // useCallback нь handler reference-ийг тогтвортой байлгана.
  const handleChange = useCallback((event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }, []);

  // Submit хийхэд default browser reload-ийг зогсоож, React auth flow ажиллуулна.
  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();
      setError("");
      try {
        await login(form.email, form.password);
        // Хэрэв protected route-оос ирсэн бол өмнөх page руу, үгүй бол dashboard руу явна.
        navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
      } catch (err) {
        setError(err.message);
        // useRef-ийн бодит хэрэглээ: invalid login үед input focus.
        emailRef.current?.focus();
      }
    },
    [form, login, location.state?.from?.pathname, navigate]
  );

  return (
    <AuthCard title="Нэвтрэх" subtitle="Role-д үндэслэн тохирох самбар руу шилжинэ.">
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Имэйл
          <input ref={emailRef} name="email" value={form.email} onChange={handleChange} type="email" required />
        </label>
        <label>
          Нууц үг
          <input name="password" value={form.password} onChange={handleChange} type="password" required />
        </label>
        {error ? <div className="form-error">{error}</div> : null}
        <button className="primary-button" type="submit">Нэвтрэх</button>
      </form>
      <p className="auth-link">Бүртгэлгүй юу? <Link to="/register">Бүртгүүлэх</Link></p>
    </AuthCard>
  );
}
