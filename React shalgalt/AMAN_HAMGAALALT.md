

## 1. Төслийн ерөнхий архитектур

Энэ project React + Vite дээр хийгдсэн LMS буюу Learning Management System.

Backend-ийн оронд `JSON Server` ашигласан. Өгөгдөл нь `db.json` файлд хадгалагдаж, `/users`, `/courses`, `/assignments`, `/grades` гэсэн REST endpoint-уудаар ажиллана.

Folder structure:

```text
src/
  api/          API request хийх reusable client
  components/   олон page дээр дахин ашиглагдах component
  constants/    role, category зэрэг тогтмол утгууд
  context/      AuthContext буюу login session
  hooks/        custom hooks
  pages/        route бүрийн дэлгэц
```

Яагаад ингэж салгасан бэ?

Учир нь page component зөвхөн UI болон тухайн page-ийн workflow-оо хариуцна. Auth, API, route guard, reusable UI зэрэг logic тусдаа байрласнаар код уншихад амар, засварлахад эрсдэл бага, дахин ашиглах боломжтой болно.

## 2. Auth архитектур

Auth logic `src/context/AuthContext.jsx` файлд байна.

Энд:

- login
- register
- logout
- current user
- localStorage session

гэсэн бүх authentication state төвлөрсөн.

Яагаад Context ашигласан бэ?

Login хийсэн хэрэглэгчийн мэдээлэл dashboard, courses, grades, admin гэх мэт олон component-д хэрэгтэй. Prop drilling хийхийн оронд Context ашиглавал дурын component `useAuth()` custom hook-оор user мэдээллээ авч чадна.

Яагаад localStorage ашигласан бэ?

Page refresh хийхэд React state устдаг. Тиймээс login session-ийг localStorage-д хадгалж, app дахин ачаалахад `useEffect`-ээр сэргээж байна.

## 3. Route guard

Route хамгаалалт `src/components/ProtectedRoute.jsx` файлд байна.

Энэ component:

- хэрэглэгч login хийгээгүй бол `/login`
- role тохирохгүй бол `/unauthorized`
- зөв бол child route-ийг `Outlet`-оор гаргана

React Router v6 дээр nested route ашигласан учраас `ProtectedRoute` дотор `Outlet` хэрэгтэй.

## 4. Role-based access

Role-ууд:

- `ADMIN`
- `TEACHER`
- `STUDENT`

Эдгээрийг `src/constants/roles.js` файлд тогтмол байдлаар хадгалсан. String-ийг олон газар гараар бичвэл алдаа гарах магадлалтай. Constant болгосноор typo багасна.

Role тус бүрийн эрх:

- Teacher: course CRUD, assignment create, grade create/update
- Student: course view/enroll, assignment submit, own grades view
- Admin: users manage, all course/grade read

## 5. Hook-уудын тайлбар

### useState

Form input, search filter, editing state зэрэг тухайн component дотор өөрчлөгдөх local state-д ашигласан.

Жишээ:

```jsx
const [form, setForm] = useState(...)
```

Хариулт:

`useState` нь component-ийн local, энгийн state хадгалахад тохиромжтой. Form input өөрчлөгдөх бүрт state шинэчлэгдэж UI дахин зурна.

### useEffect

API fetch хийх, localStorage-оос session сэргээх зэрэг side effect-д ашигласан.

Хариулт:

React render хийх явцад шууд API дуудах нь буруу. `useEffect` нь render дууссаны дараа side effect ажиллуулах зориулалттай тул API fetch болон localStorage уншихад ашигласан.

### useContext

`useAuth` hook дотор `AuthContext` уншихад ашигласан.

Хариулт:

Login хийсэн user мэдээллийг олон component хэрэглэх учраас Context ашигласан. `useContext` нь Provider-оос өгсөн global auth state-ийг авах hook.

### useReducer

`useCourses` hook дотор course list CRUD state удирдахад ашигласан.

Хариулт:

Course дээр add, update, delete, set гэх мэт олон action байгаа. Ийм олон төрлийн state update-г `useState`-ээр тарааж бичихээс `useReducer` илүү цэгцтэй.

### useCallback

Login, register, form handler, CRUD function зэрэг function reference тогтвортой байлгахад ашигласан.

Хариулт:

`useCallback` нь function-ийг memoize хийдэг. Child component руу дамжуулах function эсвэл dependency array-д орж байгаа function render бүрт шинээр үүсээд effect давхар ажиллахаас сэргийлнэ.

Хэзээ хэрэглэх вэ?

- function child component руу prop болж дамжиж байвал
- function `useEffect` dependency болж байвал
- expensive component дахин render болохоос сэргийлэх үед

Хэзээ хэрэглэх шаардлагагүй вэ?

Жижиг component дотор ганц хоёр энгийн handler байвал заавал хэрэггүй. Хэт их ашиглавал код төвөгтэй болно.

### useMemo

Filtered courses, dashboard stats, visible grades зэрэг derived data-д ашигласан.

Хариулт:

`useMemo` нь тооцоолсон утгыг cache хийдэг. Жишээ нь course list, search query, category өөрчлөгдөөгүй бол filtered list-ийг дахин тооцохгүй.

Хэзээ хэрэглэх вэ?

- array filter/map/sort зэрэг тооцоо давтагдаж байвал
- dependency өөрчлөгдөөгүй үед өмнөх result ашиглах хэрэгтэй бол
- memoized child component руу object/array дамжуулж байвал

Хэзээ хэрэглэх шаардлагагүй вэ?

Маш энгийн `const fullName = first + last` гэх мэт хөнгөн тооцоонд хэрэглэх шаардлагагүй.

### useRef

Login failed үед email input дээр focus буцааж өгөхөд ашигласан.

Хариулт:

`useRef` нь DOM element рүү шууд reference авах эсвэл render хооронд хадгалагдах боловч render үүсгэхгүй value хадгалахад ашиглагдана. Энэ project дээр input focus хийхэд хэрэглэсэн.

### Custom hooks

`useAuth`, `useFetch`, `useCourses` гэсэн custom hook-ууд байна.

Яагаад custom hook ашигласан бэ?

Дахин ашиглагдах logic-ийг component-оос салгаж, code duplication багасгахын тулд. Жишээ нь олон page API fetch хийдэг тул `useFetch` болгосон.

## 6. Component тайлбар

### App.jsx

Бүх route-ийг тодорхойлдог root component.

Асуувал:

`App.jsx` дээр routing төвлөрсөн. Public route болох login/register тусдаа, protected route-ууд `ProtectedRoute` дотор байна. Role шаардлагатай route-уудад `allowedRoles` prop өгсөн.

### AppLayout.jsx

Sidebar, navigation, logout, user info харуулдаг layout.

Асуувал:

Энэ component page бүрт давтагдах layout-ийг нэг газар төвлөрүүлсэн. Sidebar menu нь user role-оос хамаарч filter хийгддэг.

### ProtectedRoute.jsx

Auth болон role permission шалгадаг route guard.

Асуувал:

Энэ component хэрэглэгчийн session болон role-г шалгаад зөв route руу нэвтрүүлнэ. React Router v6 nested route ашиглаж байгаа тул child route-г `Outlet`-оор render хийдэг.

### Courses.jsx

Course list, search, category filter, teacher CRUD, student enroll logic байна.

Асуувал:

Course page нь role-оос хамаарч өөр UI харуулна. Teacher бол form болон edit/delete гарна. Student бол enroll button гарна. `useMemo` ашиглан search/filter result тооцсон.

### Assignments.jsx

Teacher assignment нэмнэ, student submission илгээнэ.

Асуувал:

Assignment нь course-той `courseId`-аар холбогддог. Student submit хийхэд тухайн assignment-ийн `submissions` array дотор studentId-аар хадгална.

### Grades.jsx

Teacher grade оруулна, student өөрийн grade харна.

Асуувал:

Grade нь `courseId`, `assignmentId`, `studentId`, `teacherId`-аар холбогдоно. Teacher existing grade байвал patch, байхгүй бол post хийдэг.

### AdminUsers.jsx

Admin user list харж, role өөрчилж, active toggle хийж, delete хийж чадна.

Асуувал:

Энэ route зөвхөн ADMIN role-д нээлттэй. Role update хийх үед хэрэв admin өөрийн role-г өөрчилбөл session user-ийг мөн шинэчилнэ.

## 7. JSON Server data model

### users

```json
{
  "id": "u1",
  "name": "Admin User",
  "email": "admin@lms.mn",
  "password": "123456",
  "role": "ADMIN",
  "active": true
}
```

### courses

Course нь teacher болон students-тэй холбогдоно.

```json
{
  "teacherId": "u2",
  "studentIds": ["u3"]
}
```

### assignments

Assignment нь course-той `courseId`-аар холбогдоно.

### grades

Grade нь course, assignment, student, teacher гэсэн relation-тэй.

## 8. Багш асууж магадгүй нэмэлт асуултууд

### Яагаад Vite ашигласан бэ?

Шаардлагад CRA биш Vite гэж заасан. Vite нь development server хурдан, build тохиргоо хөнгөн, React project эхлүүлэхэд тохиромжтой.

### Яагаад JSON Server ашигласан бэ?

Шалгалтын шаардлагаар REST backend simulation хийх хэрэгтэй. JSON Server нь богино хугацаанд `/users`, `/courses`, `/assignments`, `/grades` endpoint үүсгэж CRUD турших боломж өгдөг.

### Яагаад API client тусдаа файлд байна?

Fetch logic-ийг page бүрт давтаж бичихээс сэргийлсэн. Хэрэв backend URL өөрчлөгдвөл зөвхөн `src/api/client.js` файлыг засна.

### Яагаад password client-side шалгаж байгаа вэ?

Энэ бол production authentication биш, шалгалтын JSON Server demo. JSON Server-ийн query behavior-оос шалтгаалж email-ээр хэрэглэгч аваад password-ийг demo түвшинд шалгасан. Production дээр password backend дээр hash хэлбэрээр шалгагдах ёстой.

### Яагаад role constant ашигласан бэ?

`"ADMIN"` гэх мэт string-ийг олон газар гараар бичвэл typo гарч route guard эвдэрч болно. Constant ашигласнаар нэг эх үүсвэртэй болсон.

### Энэ project-ийн сул тал юу вэ?

Production түвшинд password hashing, JWT token, backend validation, pagination, тест, optimistic update, error boundary нэмэх хэрэгтэй. Энэ project нь 90 минутын шалгалтын шаардлагад зориулсан full-stack simulation.

### Дутуу сайжруулж болох зүйл?

- Unit test болон integration test нэмэх
- React Query ашиглаж cache/refetch сайжруулах
- Assignment edit/delete нэмэх
- Grade filter нэмэх
- Backend validation хийх
- Password hash болон token auth хийх

## 9. Богино хамгаалалтын яриа

Энэ app-ийн architecture-ийг role-based LMS шаардлагад тааруулж салгасан. `AuthContext` login session-ийг төвлөрүүлдэг, `ProtectedRoute` route permission шалгадаг, page component-ууд зөвхөн тухайн дэлгэцийн workflow-г хариуцдаг. API request-үүд `api/client.js`-ээр нэг сувгаар явдаг учраас backend өөрчлөгдөхөд олон файл засах шаардлагагүй. Custom hook-ууд болох `useFetch`, `useAuth`, `useCourses` нь давтагдах logic-ийг component-оос салгаж, кодыг уншихад ойлгомжтой болгосон.

Hook-уудыг шаардлагын дагуу утгатай ашигласан. `useState` form/filter-д, `useEffect` API болон session side effect-д, `useContext` auth state авахад, `useReducer` course CRUD state-д, `useCallback` function reference тогтвортой байлгахад, `useMemo` filtered/derived data cache хийхэд, `useRef` input focus хийхэд ашиглагдсан.
