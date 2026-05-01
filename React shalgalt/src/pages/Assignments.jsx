import { Plus } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/client";
import PageHeader from "../components/PageHeader";
import StatusMessage from "../components/StatusMessage";
import { ROLES } from "../constants/roles";
import { useAuth } from "../hooks/useAuth";
import { useFetch } from "../hooks/useFetch";

const blankAssignment = { title: "", description: "", dueDate: "", status: "open" };

// Assignments page нь нэг course-ийн даалгаврууд болон student submission-ийг хариуцна.
export default function Assignments() {
  // URL дахь /courses/:id/assignments id-г авч тухайн course-той холбоно.
  const { id } = useParams();
  const { user } = useAuth();
  // Course detail болон assignments list-ийг API-аас татна.
  const course = useFetch(`/courses/${id}`);
  const assignments = useFetch(`/assignments?courseId=${id}`);
  // Teacher-ийн даалгавар үүсгэх form state.
  const [form, setForm] = useState(blankAssignment);
  // Assignment бүрт student бичиж буй submission text-ийг assignment id-аар хадгална.
  const [submissionText, setSubmissionText] = useState({});

  // Зөвхөн teacher assignment нэмэх эрхтэй.
  const canManage = user.role === ROLES.TEACHER;

  // Due date-аар эрэмбэлсэн list-ийг useMemo-оор cache хийж байна.
  const sortedAssignments = useMemo(() => {
    return [...assignments.data].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [assignments.data]);

  // Assignment create form-ийн input handler.
  const handleChange = useCallback((event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }, []);

  // Teacher шинэ assignment үүсгэнэ.
  async function handleCreate(event) {
    event.preventDefault();
    await api.post("/assignments", {
      ...form,
      id: crypto.randomUUID(),
      courseId: id,
      submissions: []
    });
    setForm(blankAssignment);
    assignments.refetch();
  }

  // Student assignment submission хийх буюу өмнөх submission-оо update хийнэ.
  async function submitWork(assignment) {
    // Өөрийн хуучин submission-ийг авч хаяад шинэ хувилбарыг нэмнэ.
    const otherSubmissions = assignment.submissions?.filter((item) => item.studentId !== user.id) || [];
    await api.patch(`/assignments/${assignment.id}`, {
      submissions: [
        ...otherSubmissions,
        {
          studentId: user.id,
          content: submissionText[assignment.id] || "",
          submittedAt: new Date().toISOString().slice(0, 10)
        }
      ]
    });
    // Submit хийсний дараа textarea цэвэрлээд API-аас шинэ data татна.
    setSubmissionText((current) => ({ ...current, [assignment.id]: "" }));
    assignments.refetch();
  }

  return (
    <>
      <PageHeader
        eyebrow="Assignments"
        title={`${course.data?.title || "Хичээл"} - даалгавар`}
        description="Багш даалгавар нэмнэ, сурагч өөрийн ажлыг илгээнэ."
      />
      <StatusMessage loading={course.loading || assignments.loading} error={course.error || assignments.error} />

      {canManage ? (
        <section className="panel">
          <h2>Даалгавар нэмэх</h2>
          <form className="grid-form" onSubmit={handleCreate}>
            <input name="title" value={form.title} onChange={handleChange} placeholder="Гарчиг" required />
            <input name="dueDate" value={form.dueDate} onChange={handleChange} type="date" required />
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="open">Нээлттэй</option>
              <option value="closed">Хаалттай</option>
            </select>
            <textarea name="description" value={form.description} onChange={handleChange} placeholder="Даалгаврын тайлбар" required />
            <button className="primary-button" type="submit"><Plus size={18} />Нэмэх</button>
          </form>
        </section>
      ) : null}

      <section className="list-panel">
        {sortedAssignments.map((assignment) => {
          const ownSubmission = assignment.submissions?.find((item) => item.studentId === user.id);
          return (
            <article className="row-card" key={assignment.id}>
              <div>
                <span className="badge">{assignment.status}</span>
                <h2>{assignment.title}</h2>
                <p>{assignment.description}</p>
                <small>Дуусах өдөр: {assignment.dueDate}</small>
              </div>
              {user.role === ROLES.STUDENT ? (
                <div className="submit-box">
                  <textarea
                    value={submissionText[assignment.id] ?? ownSubmission?.content ?? ""}
                    onChange={(event) => setSubmissionText((current) => ({ ...current, [assignment.id]: event.target.value }))}
                    placeholder="Илгээх линк эсвэл тайлбар"
                  />
                  <button className="secondary-button" onClick={() => submitWork(assignment)}>
                    {ownSubmission ? "Засаж илгээх" : "Илгээх"}
                  </button>
                </div>
              ) : (
                <strong>{assignment.submissions?.length || 0} илгээлт</strong>
              )}
            </article>
          );
        })}
      </section>
    </>
  );
}
