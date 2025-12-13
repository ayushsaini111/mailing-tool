// src/hooks/useFetchBlocks.js
import { useCallback, useEffect, useState } from "react";

export default function useFetchBlocks(fetchUrl = "/api/blocks") {
  const [blocks, setBlocks] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(fetchUrl);
      if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
      const data = await res.json();
      setBlocks(Array.isArray(data) ? data : (data.blocks || []));
    } catch (err) {
      console.error("useFetchBlocks load error:", err);
    } finally {
      setLoading(false);
    }
  }, [fetchUrl]);

  useEffect(() => { load(); }, [load]);

  return { blocks, loading, refresh: load };
}
