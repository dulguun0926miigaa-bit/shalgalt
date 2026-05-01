import { BookOpen, ClipboardList, GraduationCap, UsersRound } from "lucide-react";
import { useMemo } from "react";
import PageHeader from "../components/PageHeader";
import StatusMessage from "../components/StatusMessage";
import { ROLES } from "../constants/roles";
import { useAuth } from "../hooks/useAuth";
import { useFetch } from "../hooks/useFetch";

// Dashboard нь role-д тохирсон system overview stats харуулна.
export default function Dashboard() {
  const { user } = useAuth();
  // Dashboard stats гаргахын тулд үндсэн resource-уудыг татна.
  const courses = useFetch("/courses");
  const users = useFetch("/users");
  const assignments = useFetch("/assignments");
  const grades = useFetch("/grades");

  // useMemo нь data эсвэл user өөрчлөгдөхөд л stats дахин тооцно.
  const stats = useMemo(() => {
    const ownCourses = user.role === ROLES.TEACHER
      ? courses.data.filter((course) => course.teacherId === user.id)
      : courses.data.filter((course) => course.studentIds?.includes(user.id) || user.role === ROLES.ADMIN);

    return [
      { label: "Хичээл", value: ownCourses.length, icon: BookOpen },
      { label: "Даалгавар", value: assignments.data.length, icon: ClipboardList },
      { label: "Дүн", value: grades.data.length, icon: GraduationCap },
      { label: "Хэрэглэгч", value: users.data.length, icon: UsersRound }
    ];
  }, [assignments.data, courses.data, grades.data, user.id, user.role, users.data]);

  // Олон request-ийн loading/error state-ийг нэгтгэсэн.
  const loading = courses.loading || users.loading || assignments.loading || grades.loading;
  const error = courses.error || users.error || assignments.error || grades.error;

  return (
    <>
      <PageHeader
        eyebrow="Dashboard"
        title={`Сайн байна уу, ${user.name}`}
        description="Өөрийн рольд тохирох LMS үйл ажиллагааны товч хяналт."
      />
      <StatusMessage loading={loading} error={error} />
      {!loading && !error ? (
        <section className="stat-grid">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <article className="stat-card" key={stat.label}>
                <Icon size={22} />
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </article>
            );
          })}
        </section>
      ) : null}
    </>
  );
}
