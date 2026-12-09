export interface OpportunityRow {
  id: string; recruiterId?: number; title: string; institution: string; recruiter: string; modality: string;
  area: string; location: string; deadline: string; registrationStartsAt: string; slots: number; compensation: string;
  description: string; requirements: string; status: string; createdAt: string;
  selectionStage?: "REVIEW" | "INTERVIEW" | "FINALIZED"; registrationsClosedAt?: string | null;
  stages: { id: string; opportunityId: string; position: number; name: string }[];
}
export interface ApplicationRow {
  id: string; opportunityId: string; studentId: number; candidateName: string; candidateEmail: string;
  course: string; status: string; appliedAt: string; createdAt: string; stageIndex: number;
  selectionStage?: "REVIEW" | "INTERVIEW" | "FINALIZED";
  candidate?: { name: string; email: string; course?: string; semester?: number; summary?: string; skills?: string; interests?: string; experiences?: { id?: number; organization: string; position: string; description?: string; startDate: string; endDate?: string; current: boolean }[] };
  opportunity?: { id: number; title: string; modality: string; location?: string };
}
export interface ProfileRow {
  id: string | number; name: string; email: string; phone?: string; course?: string; organization?: string;
  registrationNumber?: string; semester?: number; interests?: string; experiences?: { id?: number; position: string; organization: string; startDate: string; endDate?: string; current: boolean; description?: string }[];
  sector?: string; bio?: string; skills?: string; focusArea?: string; website?: string; role: string; status?: string;
}
export interface FollowedRow { id: string; name: string; type: string; kind?: string; sector?: string }

export type DemoRole = "visitante" | "aluno" | "recrutador" | "administrador";

export const MODALITY_CLASS: Record<string, string> = {
  INTERNSHIP: "border-[#0AB0AB] bg-[#0AB0AB]/15 text-[#056b68]",
  SCIENTIFIC_INITIATION: "border-[#071D41] bg-[#071D41]/10 text-[#071D41]",
  TECHNOLOGICAL_INITIATION: "border-[#8a6a2e] bg-[#D4B277]/30 text-[#5c4315]",
  EXTENSION: "border-[#8C0333] bg-[#8C0333]/10 text-[#8C0333]",
  SCHOLARSHIP: "border-[#166534] bg-[#16a34a]/15 text-[#14532d]",
};

export const OPP_STATUS_LABEL: Record<string, string> = {
  aberta: "Aberta",
  pendente: "Pendente",
  encerrada: "Encerrada",
  rascunho: "Rascunho",
  rejeitada: "Rejeitada",
};

export const APP_STATUS_LABEL: Record<string, string> = {
  enviada: "Enviada",
  em_analise: "Em análise",
  em_entrevista: "Entrevista",
  aprovado: "Aprovado",
  reprovado: "Reprovado",
  cancelada: "Cancelado",
};

export const PROFILE_ROLE_LABEL: Record<string, string> = {
  aluno: "Aluno",
  recrutador: "Recrutador",
  administrador: "Administrador",
};

export const ROLE_VIEW_LABEL: Record<DemoRole, string> = {
  visitante: "Visitante",
  aluno: "Aluno",
  recrutador: "Recrutador",
  administrador: "Administrador",
};

export const NAV_BY_ROLE: Record<DemoRole, { to: string; label: string }[]> = {
  visitante: [{ to: "/", label: "Oportunidades" }],
  aluno: [
    { to: "/", label: "Oportunidades" },
    { to: "/aluno/perfil", label: "Meu perfil" },
    { to: "/aluno/curriculo", label: "Gerar currículo" },
    { to: "/aluno/candidaturas", label: "Candidaturas" },
    { to: "/aluno/seguindo", label: "Seguindo" },
  ],
  recrutador: [
    { to: "/", label: "Oportunidades" },
    { to: "/recrutador/perfil", label: "Meu perfil" },
    { to: "/recrutador/nova", label: "Nova oportunidade" },
    { to: "/recrutador/oportunidades", label: "Minhas oportunidades" },
  ],
  administrador: [
    { to: "/", label: "Oportunidades" },
    { to: "/admin/aprovacao", label: "Autorizar recrutador" },
    { to: "/admin/oportunidades", label: "Gestão de oportunidades" },
    { to: "/admin/usuarios", label: "Usuários" },
  ],
};

export function formatDate(iso: string) {
  return new Date(`${iso.slice(0, 10)}T00:00:00`).toLocaleDateString("pt-BR");
}

export function daysUntil(iso: string) {
  const ms = new Date(`${iso.slice(0, 10)}T00:00:00`).getTime() - Date.now();
  return Math.ceil(ms / 86_400_000);
}
