// Role нэрүүдийг constant болгосноор "ADMIN", "TEACHER" гэх string typo гарахаас хамгаална.
export const ROLES = {
  ADMIN: "ADMIN",
  TEACHER: "TEACHER",
  STUDENT: "STUDENT"
};

// UI дээр English role code биш Монгол label харуулах map.
export const roleLabels = {
  ADMIN: "Админ",
  TEACHER: "Багш",
  STUDENT: "Сурагч"
};

// Course form болон filter дээр ашиглагдах ангиллууд.
export const categories = ["Frontend", "Backend", "Design", "Database", "General"];
