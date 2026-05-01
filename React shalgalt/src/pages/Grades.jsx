import { Save } from "lucide-react";
import { useMemo, useState } from "react";
import { api } from "../api/client";
import PageHeader from "../components/PageHeader";
import StatusMessage from "../components/StatusMessage";
import { ROLES } from "../constants/roles";
import { useAuth } from "../hooks/useAuth";
import { useFetch } from "../hooks/useFetch";

// Grades page нь teacher-д grade create/update, student-д own grades view өгдөг.
export default function Grades() {
  const { user } = useAuth();
  // Grade table-д course, assignment, student нэр харуулахын тулд related data-уудыг татна.
  const courses = useFetch("/courses");
  const assignments = useFetch("/assignments");
  const users = useFetch("/users?role=STUDENT");
  const grades = useFetch("/grades");
  // Teacher grade оруулах form-ийн local state.
  const [draft, setDraft] = useState({ courseId: "", assignmentId: "", studentId: "", score: "", feedback: "" });

  // useMemo нь user.role болон grades өөрчлөгдөх үед л харагдах grade list тооцно.
  const visibleGrades = useMemo(() => {
    if (user.role === ROLES.STUDENT) {
      // Student зөвхөн өөрийн дүнг харна.
      return grades.data.filter((grade) => grade.studentId === user.id);
    }
    if (user.role === ROLES.TEACHER) {
      // Teacher зөвхөн өөрийн оруулсан дүнг харна.
      return grades.data.filter((grade) => grade.teacherId === user.id);
    }
    // Admin бүх дүнг read-only харна.
    return grades.data;
  }, [grades.data, user.id, user.role]);

  // Сонгосон course-д харьяалагдах assignment-уудыг filter хийж select дээр харуулна.
  const assignmentOptions = useMemo(() => {
    return assignments.data.filter((assignment) => !draft.courseId || assignment.courseId === draft.courseId);
  }, [assignments.data, draft.courseId]);

  // Teacher grade хадгалах үед existing grade байвал update, байхгүй бол create хийнэ.
  async function saveGrade(event) {
    event.preventDefault();
    const existing = grades.data.find(
      (grade) => grade.assignmentId === draft.assignmentId && grade.studentId === draft.studentId
    );
    const payload = {
      ...draft,
      score: Number(draft.score),
      teacherId: user.id,
      updatedAt: new Date().toISOString().slice(0, 10)
    };

    if (existing) {
      await api.patch(`/grades/${existing.id}`, payload);
    } else {
      await api.post("/grades", { id: crypto.randomUUID(), ...payload });
    }

    // Save хийсний дараа form цэвэрлээд grade list дахин татна.
    setDraft({ courseId: "", assignmentId: "", studentId: "", score: "", feedback: "" });
    grades.refetch();
  }

  // Олон API зэрэг ачаалж байгаа тул loading/error-ийг нэгтгэж UI-д өгнө.
  const loading = courses.loading || assignments.loading || users.loading || grades.loading;
  const error = courses.error || assignments.error || users.error || grades.error;

  return (
    <>
      <PageHeader eyebrow="Grades" title="Дүнгийн бүртгэл" description="Багш дүн оруулж засна, сурагч өөрийн дүнг харна." />
      <StatusMessage loading={loading} error={error} />

      {user.role === ROLES.TEACHER ? (
        <section className="panel">
          <h2>Дүн оруулах</h2>
          <form className="grid-form" onSubmit={saveGrade}>
            <select value={draft.courseId} onChange={(event) => setDraft((current) => ({ ...current, courseId: event.target.value, assignmentId: "" }))} required>
              <option value="">Хичээл сонгох</option>
              {courses.data.filter((course) => course.teacherId === user.id).map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
            </select>
            <select value={draft.assignmentId} onChange={(event) => setDraft((current) => ({ ...current, assignmentId: event.target.value }))} required>
              <option value="">Даалгавар сонгох</option>
              {assignmentOptions.map((assignment) => <option key={assignment.id} value={assignment.id}>{assignment.title}</option>)}
            </select>
            <select value={draft.studentId} onChange={(event) => setDraft((current) => ({ ...current, studentId: event.target.value }))} required>
              <option value="">Сурагч сонгох</option>
              {users.data.map((student) => <option key={student.id} value={student.id}>{student.name}</option>)}
            </select>
            <input value={draft.score} onChange={(event) => setDraft((current) => ({ ...current, score: event.target.value }))} type="number" min="0" max="100" placeholder="Оноо" required />
            <textarea value={draft.feedback} onChange={(event) => setDraft((current) => ({ ...current, feedback: event.target.value }))} placeholder="Санал хүсэлт" />
            <button className="primary-button" type="submit"><Save size={18} />Хадгалах</button>
          </form>
        </section>
      ) : null}

      <section className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Хичээл</th>
              <th>Даалгавар</th>
              <th>Сурагч</th>
              <th>Оноо</th>
              <th>Тайлбар</th>
            </tr>
          </thead>
          <tbody>
            {visibleGrades.map((grade) => (
              <tr key={grade.id}>
                <td>{courses.data.find((course) => course.id === grade.courseId)?.title || "-"}</td>
                <td>{assignments.data.find((assignment) => assignment.id === grade.assignmentId)?.title || "-"}</td>
                <td>{users.data.find((student) => student.id === grade.studentId)?.name || user.name}</td>
                <td><strong>{grade.score}</strong></td>
                <td>{grade.feedback}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
