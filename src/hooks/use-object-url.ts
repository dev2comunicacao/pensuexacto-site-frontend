import { useCallback, useEffect, useRef, useState } from "react";

export function useObjectUrl() {
  const [objectUrl, setObjectUrl] = useState("");
  const currentUrl = useRef("");

  const setFile = useCallback((file: File | null) => {
    const nextUrl = file ? URL.createObjectURL(file) : "";
    const previousUrl = currentUrl.current;
    currentUrl.current = nextUrl;
    setObjectUrl(nextUrl);
    if (previousUrl) URL.revokeObjectURL(previousUrl);
  }, []);

  useEffect(() => () => {
    if (currentUrl.current) URL.revokeObjectURL(currentUrl.current);
    currentUrl.current = "";
  }, []);

  return [objectUrl, setFile] as const;
}
