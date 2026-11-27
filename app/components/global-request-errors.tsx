import { useEffect, useState } from "react";
import { toUserErrorMessage } from "@/lib/errors";

export function GlobalRequestErrors() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    const onRequestError = (event: Event) => {
      const detail = (event as CustomEvent<unknown>).detail;
      setMessage(toUserErrorMessage(detail));
    };
    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      setMessage(toUserErrorMessage(event.reason));
    };
    window.addEventListener("portal:request-error", onRequestError);
    window.addEventListener("unhandledrejection", onUnhandledRejection);
    return () => {
      window.removeEventListener("portal:request-error", onRequestError);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
    };
  }, []);

  if (!message) return null;
  return (
    <div role="alert" className="fixed bottom-4 right-4 z-[100] flex max-w-md items-start gap-4 rounded-lg border border-destructive/30 bg-background p-4 text-foreground shadow-lg">
      <div className="min-w-0 flex-1">
        <p className="font-semibold">Não foi possível concluir</p>
        <p className="mt-1 text-sm text-muted-foreground">{message}</p>
      </div>
      <button type="button" className="rounded px-2 py-1 text-sm text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => setMessage("")}>
        Fechar
      </button>
    </div>
  );
}
