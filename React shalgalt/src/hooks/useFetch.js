import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";

// useFetch нь GET request хийх давтагддаг logic-ийг нэг custom hook болгосон.
// Энэ hook олон page дээр loading, error, data, refetch хэрэгтэй үед дахин ашиглагдана.
export function useFetch(path, options = {}) {
  // data нь API-аас ирсэн result. initialData өгвөл эхний default value болно.
  const [data, setData] = useState(options.initialData ?? []);
  // loading нь request явж байгаа эсэхийг UI дээр харуулахад хэрэглэгдэнэ.
  const [loading, setLoading] = useState(true);
  // error нь API алдааг component дээр харуулах state.
  const [error, setError] = useState("");

  // refetch function-ийг useCallback хийсэн нь dependency-д тогтвортой reference өгөх зорилготой.
  const refetch = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      // api.get нь src/api/client.js дээрх reusable GET helper.
      const result = await api.get(path);
      setData(result);
      return result;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [path]);

  // path өөрчлөгдөх бүрт API-аас мэдээллээ автоматаар татна.
  useEffect(() => {
    // ignore flag нь component unmount болсон хойно setState дуудагдахаас сэргийлнэ.
    let ignore = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const result = await api.get(path);
        if (!ignore) {
          setData(result);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    // Effect эхлэх үед load function ажиллаж API request явуулна.
    load();
    // Cleanup нь unmount эсвэл path солигдох үед хуучин request-ийн state update-г хаана.
    return () => {
      ignore = true;
    };
  }, [path]);

  // Component-д хэрэгтэй бүх state болон refetch function-ийг буцаана.
  return { data, setData, loading, error, refetch };
}
