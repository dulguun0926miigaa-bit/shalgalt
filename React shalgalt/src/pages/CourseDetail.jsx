import { Link, useParams } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import StatusMessage from "../components/StatusMessage";
import { useFetch } from "../hooks/useFetch";

// CourseDetail нь нэг хичээлийн мэдээлэл, даалгавар/дүнгийн товч тоог харуулна.
export default function CourseDetail() {
  // URL parameter-аас course id авна.
  const { id } = useParams();
  // Course, assignment, grade data-г courseId-аар холбож татна.
  const course = useFetch(`/courses/${id}`);
  const assignments = useFetch(`/assignments?courseId=${id}`);
  const grades = useFetch(`/grades?courseId=${id}`);

  return (
    <>
      <PageHeader eyebrow="Course detail" title={course.data?.title || "Хичээл"} description={course.data?.description} />
      <StatusMessage loading={course.loading} error={course.error} />
      {!course.loading && !course.error ? (
        <section className="detail-grid">
          <article className="panel">
            <h2>Ерөнхий мэдээлэл</h2>
            <p><strong>Ангилал:</strong> {course.data.category}</p>
            <p><strong>Төлөв:</strong> {course.data.status}</p>
            <p><strong>Бүртгэлтэй сурагч:</strong> {course.data.studentIds?.length || 0}</p>
            <Link className="primary-button narrow" to={`/courses/${id}/assignments`}>Даалгавар харах</Link>
          </article>
          <article className="panel">
            <h2>Товч тоо</h2>
            <StatusMessage loading={assignments.loading || grades.loading} error={assignments.error || grades.error} />
            <div className="mini-stats">
              <span>Даалгавар <strong>{assignments.data.length || 0}</strong></span>
              <span>Дүн <strong>{grades.data.length || 0}</strong></span>
            </div>
          </article>
        </section>
      ) : null}
    </>
  );
}
