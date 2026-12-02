import { useEffect, useState } from "react";

export function useFetch(fetchFunction, dependencies = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadData() {
      setLoading(true);
      setError(null);

      try {
        const result = await fetchFunction();

        if (active) setData(result);
      } catch (err) {
        if (active) {
          setError(err.message || "Something went wrong.");
          setData(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [...dependencies, retryCount]);

  function retry() {
    setRetryCount((count) => count + 1);
  }

  return { data, loading, error, retry };
}