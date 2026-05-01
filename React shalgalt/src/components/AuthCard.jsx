import { BookMarked } from "lucide-react";

// AuthCard нь login/register page-ийн shared visual wrapper.
export default function AuthCard({ title, subtitle, children }) {
  return (
    <main className="auth-screen">
      <section className="auth-panel">
        {/* Зүүн талын demo info хэсэг. */}
        <div className="auth-info">
          <BookMarked size={42} />
          <h1>Learning Management System</h1>
          <p>Хичээл, даалгавар, дүн, хэрэглэгчийн эрхийг role-based урсгалаар удирдах React апп.</p>
          <div className="demo-users">
            <span>admin@lms.mn / 123456</span>
            <span>teacher@lms.mn / 123456</span>
            <span>student@lms.mn / 123456</span>
          </div>
        </div>
        {/* children дотор Login эсвэл Register form орж ирнэ. */}
        <div className="auth-card">
          <span className="eyebrow">LMS Exam</span>
          <h2>{title}</h2>
          <p>{subtitle}</p>
          {children}
        </div>
      </section>
    </main>
  );
}
