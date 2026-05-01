import { useCallback, useEffect, useReducer } from "react";
import { api } from "../api/client";
import { useFetch } from "./useFetch";

// Course list дээр add/update/delete гэх олон action байгаа тул reducer ашигласан.
function reducer(state, action) {
  switch (action.type) {
    // API-аас татсан бүх course-ийг local reducer state-д онооно.
    case "set":
      return action.payload;
    // Шинэ course нэмэгдэхэд list-ийн эхэнд байрлуулна.
    case "add":
      return [action.payload, ...state];
    // Зассан course-ийг id-аар нь олж шинэ object-оор солино.
    case "update":
      return state.map((course) => (course.id === action.payload.id ? action.payload : course));
    // Устгасан course-ийг id-аар filter хийж list-ээс авна.
    case "delete":
      return state.filter((course) => course.id !== action.payload);
    default:
      return state;
  }
}

// useCourses нь course CRUD logic-ийг Courses page-ээс салгасан custom hook.
export function useCourses() {
  // Эхлээд бүх course-ийг generic useFetch hook-оор татна.
  const fetched = useFetch("/courses", { initialData: [] });
  // Дараа нь CRUD action-уудыг reducer-ээр удирдана.
  const [courses, dispatch] = useReducer(reducer, []);

  // API-аас шинэ data ирэх бүрт reducer state-ээ sync хийнэ.
  useEffect(() => {
    dispatch({ type: "set", payload: fetched.data });
  }, [fetched.data]);

  // createCourse function тогтвортой reference-тэй байх тул useCallback ашигласан.
  const createCourse = useCallback(async (course) => {
    const created = await api.post("/courses", course);
    dispatch({ type: "add", payload: created });
    return created;
  }, []);

  // updateCourse нь backend дээр PATCH хийж, дараа нь local reducer state шинэчилнэ.
  const updateCourse = useCallback(async (id, patch) => {
    const updated = await api.patch(`/courses/${id}`, patch);
    dispatch({ type: "update", payload: updated });
    return updated;
  }, []);

  // deleteCourse нь backend дээр DELETE хийж, дараа нь local list-ээс устгана.
  const deleteCourse = useCallback(async (id) => {
    await api.delete(`/courses/${id}`);
    dispatch({ type: "delete", payload: id });
  }, []);

  // Page component ашиглахад хэрэгтэй state болон CRUD function-уудыг буцаана.
  return {
    courses,
    loading: fetched.loading,
    error: fetched.error,
    refetch: fetched.refetch,
    createCourse,
    updateCourse,
    deleteCourse
  };
}
