import { useEffect, useState } from "react";

const KEY = "ufma-high-contrast";

export function useHighContrast() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const on = localStorage.getItem(KEY) === "1";
    setEnabled(on);
    document.documentElement.classList.toggle("high-contrast", on);
  }, []);

  const toggle = (next: boolean) => {
    setEnabled(next);
    localStorage.setItem(KEY, next ? "1" : "0");
    document.documentElement.classList.toggle("high-contrast", next);
  };

  return { enabled, toggle };
}
