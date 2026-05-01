// JSON Server-ийн үндсэн хаяг. Бүх REST request энэ base URL дээр нэмэгдэж явна.
const API_URL = "http://localhost:4000";

// request() нь fetch API-г нэг газар төвлөрүүлсэн helper function.
// Ингэснээр page бүрт headers, error handling, JSON parse-ийг дахин бичихгүй.
async function request(path, options = {}) {
  // path нь жишээ нь "/users" эсвэл "/courses/1" хэлбэртэй ирнэ.
  const response = await fetch(`${API_URL}${path}`, {
    // JSON Server рүү өгөгдөл илгээхдээ JSON format ашиглаж байгаагаа хэлнэ.
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    },
    // method, body гэх мэт нэмэлт тохиргоог гаднаас options-оор авна.
    ...options
  });

  // HTTP status амжилтгүй бол component руу error шидэж, UI дээр харуулах боломжтой.
  if (!response.ok) {
    throw new Error(`API алдаа: ${response.status}`);
  }

  // DELETE зэрэг response body байхгүй үед JSON parse хийхгүй.
  return response.status === 204 ? null : response.json();
}

// api object нь CRUD method-уудыг ойлгомжтой нэртэй болгож экспортолж байна.
export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: "POST", body: JSON.stringify(body) }),
  put: (path, body) => request(path, { method: "PUT", body: JSON.stringify(body) }),
  patch: (path, body) => request(path, { method: "PATCH", body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: "DELETE" })
};
