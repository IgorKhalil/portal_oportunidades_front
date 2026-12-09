import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api";
import { authService } from "@/services/auth-service";
import { useCatalogItems } from "@/hooks/use-portal-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function meta() { return [{ title: "Entrar — UFMA Oportunidades" }]; }

export default function LoginRoute() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [role, setRole] = useState<"student" | "recruiter">("student");
  const [form, setForm] = useState({ name: "", email: "", password: "", registrationNumber: "", course: "", type: "", organizationName: "", description: "", focusArea: "", website: "" });
  const recruiterTypes = useCatalogItems("RECRUITER_TYPE");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const update = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((current) => ({ ...current, [key]: event.target.value }));
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      if (mode === "register") {
        if (role === "student") await authService.registerStudent({ name: form.name, email: form.email, password: form.password, registrationNumber: form.registrationNumber, course: form.course });
        else await authService.registerRecruiter({ name: form.name, email: form.email, password: form.password, type: form.type, organizationName: form.organizationName || undefined, description: form.description || undefined, focusArea: form.focusArea || undefined, website: form.website || undefined });
      }
      const user = await authService.login({ email: form.email, password: form.password });
      queryClient.setQueryData(["portal-session"], user);
      navigate("/", { replace: true });
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "Não foi possível concluir. Confira os dados e tente novamente.");
    } finally { setBusy(false); }
  }

  return <main className="mx-auto grid min-h-[70vh] max-w-md content-center px-6 py-10">
    <Link to="/" className="mb-5 text-sm text-primary hover:underline">← Voltar às oportunidades</Link>
    <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-foreground">{mode === "login" ? "Entrar" : "Criar conta"}</h1>
      <p className="mt-1 text-sm text-muted-foreground">Acesse o portal UFMA Oportunidades.</p>
      <form className="mt-6 grid gap-4" onSubmit={submit}>
        {mode === "register" && <>
          <div className="grid gap-1.5"><Label htmlFor="name">Nome</Label><Input id="name" required value={form.name} onChange={update("name")} /></div>
          <div className="grid gap-1.5"><Label htmlFor="role">Tipo de conta</Label><select id="role" value={role} onChange={(event) => setRole(event.target.value as typeof role)} className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="student">Aluno</option><option value="recruiter">Recrutador</option></select></div>
          {role === "student" ? <>
            <div className="grid gap-1.5"><Label htmlFor="registrationNumber">Matrícula</Label><Input id="registrationNumber" required value={form.registrationNumber} onChange={update("registrationNumber")} /></div>
            <div className="grid gap-1.5"><Label htmlFor="course">Curso</Label><Input id="course" required value={form.course} onChange={update("course")} /></div>
          </> : <>
            <div className="grid gap-1.5"><Label htmlFor="type">Tipo de recrutador</Label><select id="type" required value={form.type} onChange={update("type")} className="h-10 rounded-md border border-input bg-background px-3 text-sm"><option value="">Selecione</option>{(recruiterTypes.data ?? []).map((type) => <option key={type.code} value={type.code}>{type.label}</option>)}</select></div>
            <div className="grid gap-1.5"><Label htmlFor="organizationName">{form.type === "PROFESSOR" ? "Organização ou vínculo (opcional)" : "Organização"}</Label><Input id="organizationName" required={form.type !== "PROFESSOR"} value={form.organizationName} onChange={update("organizationName")} /></div>
            <div className="grid gap-1.5"><Label htmlFor="focusArea">Área de atuação</Label><Input id="focusArea" value={form.focusArea} onChange={update("focusArea")} /></div>
            <div className="grid gap-1.5"><Label htmlFor="website">Site</Label><Input id="website" type="url" value={form.website} onChange={update("website")} /></div>
            <div className="grid gap-1.5"><Label htmlFor="description">Sobre</Label><Input id="description" value={form.description} onChange={update("description")} /></div>
          </>}
        </>}
        <div className="grid gap-1.5"><Label htmlFor="email">E-mail</Label><Input id="email" type="email" autoComplete="email" required value={form.email} onChange={update("email")} /></div>
        <div className="grid gap-1.5"><Label htmlFor="password">Senha</Label><Input id="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required value={form.password} onChange={update("password")} /></div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={busy}>{busy ? "Aguarde..." : mode === "login" ? "Entrar" : "Criar conta e entrar"}</Button>
      </form>
      <button type="button" className="mt-4 w-full text-sm text-primary underline-offset-4 hover:underline" onClick={() => { setMode((current) => current === "login" ? "register" : "login"); setError(""); }}>
        {mode === "login" ? "Ainda não tem conta? Cadastre-se" : "Já tem conta? Entrar"}
      </button>
    </div>
  </main>;
}
