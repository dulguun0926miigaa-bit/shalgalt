import { Edit3, Plus, Search, Trash2 } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { categories, ROLES } from "../constants/roles";
import { api } from "../api/client";
import PageHeader from "../components/PageHeader";
import StatusMessage from "../components/StatusMessage";
import { useAuth } from "../hooks/useAuth";
import { useCourses } from "../hooks/useCourses";

const blankCourse = { title: "", description: "", category: "Frontend", status: "active" };

// Courses page нь хичээлийн жагсаалт, хайлт, filter, teacher CRUD, student enrollment-ийг хариуцна.
export default function Courses() {
  // user.role-оор ямар үйлдэл зөвшөөрөхийг шийднэ.
  const { user } = useAuth();
  // useCourses custom hook нь course data болон CRUD function-уудыг буцаана.
  const { courses, loading, error, refetch, createCourse, updateCourse, deleteCourse } = useCourses();
  // form нь create/edit course form-ийн controlled state.
  const [form, setForm] = useState(blankCourse);
  // editingId байвал form submit нь create биш update болно.
  const [editingId, setEditingId] = useState("");
  // query болон category нь search/filter state.
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  // Зөвхөн багш course create/update/delete хийж чадна.
  const canManage = user.role === ROLES.TEACHER;

  // useMemo нь courses/query/category/user өөрчлөгдөөгүй үед filtered list-ийг дахин тооцохгүй.
  const visibleCourses = useMemo(() => {
    return courses.filter((course) => {
      // Teacher өөрийн үүсгэсэн course-уудыг харна. Student/Admin бүх course харж болно.
      const roleMatch = user.role === ROLES.TEACHER ? course.teacherId === user.id : true;
      const textMatch = `${course.title} ${course.description}`.toLowerCase().includes(query.toLowerCase());
      const categoryMatch = category === "all" || course.category === category;
      return roleMatch && textMatch && categoryMatch;
    });
  }, [category, courses, query, user.id, user.role]);

  // Form input бүрийн name-аар state update хийдэг reusable handler.
  const handleChange = useCallback((event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }, []);

  // Submit нь editingId байгаа эсэхээс хамаарч update эсвэл create хийнэ.
  async function handleSubmit(event) {
    event.preventDefault();
    if (editingId) {
      await updateCourse(editingId, form);
    } else {
      // Шинэ course дээр teacherId нь одоогийн багшийн id болно.
      await createCourse({
        ...form,
        id: crypto.randomUUID(),
        teacherId: user.id,
        studentIds: [],
        createdAt: new Date().toISOString().slice(0, 10)
      });
    }
    setForm(blankCourse);
    setEditingId("");
  }

  // Edit дарахад сонгосон course-ийн мэдээллийг form state рүү хуулна.
  function startEdit(course) {
    setEditingId(course.id);
    setForm({ title: course.title, description: course.description, category: course.category, status: course.status });
  }

  // Student enroll хийхэд course.studentIds array-д өөрийн id-г нэмнэ.
  async function enroll(course) {
    if (course.studentIds?.includes(user.id)) return;
    await api.patch(`/courses/${course.id}`, { studentIds: [...(course.studentIds || []), user.id] });
    // Backend update хийсний дараа course list-ээ дахин татна.
    refetch();
  }

  return (
    <>
      <PageHeader eyebrow="Courses" title="Хичээлийн удирдлага" description="Хайлт, ангиллын шүүлт болон role-based CRUD." />

      <section className="toolbar">
        <label className="search-box">
          <Search size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Хичээл хайх..." />
        </label>
        <select value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="all">Бүх ангилал</option>
          {categories.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </section>

      {canManage ? (
        <section className="panel">
          <h2>{editingId ? "Хичээл засах" : "Шинэ хичээл"}</h2>
          <form className="grid-form" onSubmit={handleSubmit}>
            <input name="title" value={form.title} onChange={handleChange} placeholder="Хичээлийн нэр" required />
            <select name="category" value={form.category} onChange={handleChange}>
              {categories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="active">Идэвхтэй</option>
              <option value="draft">Ноорог</option>
            </select>
            <textarea name="description" value={form.description} onChange={handleChange} placeholder="Тайлбар" required />
            <button className="primary-button" type="submit"><Plus size={18} />{editingId ? "Хадгалах" : "Нэмэх"}</button>
          </form>
        </section>
      ) : null}

      <StatusMessage loading={loading} error={error} empty={!visibleCourses.length} />
      <section className="course-grid">
        {visibleCourses.map((course) => (
          <article className="course-card" key={course.id}>
            <div className="card-top">
              <span className="badge">{course.category}</span>
              <span className={`badge ${course.status}`}>{course.status}</span>
            </div>
            <h2>{course.title}</h2>
            <p>{course.description}</p>
            <div className="card-actions">
              <Link className="secondary-button" to={`/courses/${course.id}`}>Дэлгэрэнгүй</Link>
              {user.role === ROLES.STUDENT ? (
                <button className="secondary-button" onClick={() => enroll(course)}>
                  {course.studentIds?.includes(user.id) ? "Бүртгэгдсэн" : "Бүртгүүлэх"}
                </button>
              ) : null}
              {canManage ? (
                <>
                  <button className="icon-button" onClick={() => startEdit(course)} aria-label="Засах"><Edit3 size={17} /></button>
                  <button className="icon-button danger" onClick={() => deleteCourse(course.id)} aria-label="Устгах"><Trash2 size={17} /></button>
                </>
              ) : null}
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
