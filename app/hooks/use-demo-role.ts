import { useEffect, useState } from "react";

import type { DemoRole } from "@/lib/ufma";

const KEY = "ufma-demo-role";
const EVENT = "ufma-demo-role-change";

function readRole(): DemoRole {
  const stored = typeof localStorage === "undefined" ? null : localStorage.getItem(KEY);
  return stored === "aluno" || stored === "recrutador" || stored === "administrador"
    ? stored
    : "visitante";
}

export function useDemoRole() {
  const [role, setRole] = useState<DemoRole>("visitante");
  useEffect(() => {
    setRole(readRole());
    const onChange = () => setRole(readRole());
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
  }, []);
  return role;
}

export function setDemoRole(role: DemoRole) {
  localStorage.setItem(KEY, role);
  window.dispatchEvent(new Event(EVENT));
}
