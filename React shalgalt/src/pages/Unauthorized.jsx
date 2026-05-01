import { Link } from "react-router-dom";

// Role тохироогүй үед redirect хийж харуулах энгийн page.
export default function Unauthorized() {
  return (
    <main className="screen-message">
      <h1>Эрх хүрэлцэхгүй байна</h1>
      <p>Таны роль энэ хуудсыг үзэх зөвшөөрөлгүй.</p>
      <Link className="primary-button narrow" to="/dashboard">Самбар руу буцах</Link>
    </main>
  );
}
