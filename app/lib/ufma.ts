import type {
  applications,
  followedOrganizations,
  opportunities,
  opportunityStages,
  profiles,
} from "../../drizzle/schema";

export type OpportunityRow = typeof opportunities.$inferSelect & {
  stages: (typeof opportunityStages.$inferSelect)[];
};
export type ApplicationRow = typeof applications.$inferSelect;
export type ProfileRow = typeof profiles.$inferSelect;
export type FollowedRow = typeof followedOrganizations.$inferSelect;

export type DemoRole = "visitante" | "aluno" | "recrutador" | "administrador";

export const MODALITIES = ["Estágio", "IC", "IT", "Extensão", "Bolsa"];

export const MODALITY_CLASS: Record<string, string> = {
  Estágio: "border-[#0AB0AB] bg-[#0AB0AB]/15 text-[#056b68]",
  IC: "border-[#071D41] bg-[#071D41]/10 text-[#071D41]",
  IT: "border-[#8a6a2e] bg-[#D4B277]/30 text-[#5c4315]",
  Extensão: "border-[#8C0333] bg-[#8C0333]/10 text-[#8C0333]",
  Bolsa: "border-[#166534] bg-[#16a34a]/15 text-[#14532d]",
};

export const OPP_STATUS_LABEL: Record<string, string> = {
  aberta: "Aberta",
  pendente: "Pendente",
  encerrada: "Encerrada",
};

export const APP_STATUS_LABEL: Record<string, string> = {
  em_analise: "Em Análise",
  em_entrevista: "Em Entrevista",
  aprovado: "Aprovado",
  reprovado: "Reprovado",
};

export const PROFILE_ROLE_LABEL: Record<string, string> = {
  aluno: "Aluno",
  recrutador: "Recrutador",
  administrador: "Administrador",
};

export const PROFILE_STATUS_LABEL: Record<string, string> = {
  ativo: "Ativo",
  pendente: "Pendente",
  suspenso: "Suspenso",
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
    { to: "/admin/oportunidades", label: "Gerenciar oportunidades" },
    { to: "/admin/aprovacao", label: "Aprovações" },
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

export function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function matchesBoolean(text: string, query: string) {
  const q = query.trim();
  if (!q) return true;
  const hay = normalizeText(text);
  return q
    .split(/\s+OR\s+/i)
    .some((group) =>
      group.split(/\s+AND\s+/i).every((rawTerm) => {
        const term = normalizeText(rawTerm.replace(/[()]/g, "")).trim();
        if (!term) return true;
        if (/^not\s+/.test(term)) {
          return !hay.includes(term.replace(/^not\s+/, ""));
        }
        return hay.includes(term);
      }),
    );
}

export function similarityScore(text: string, query: string) {
  const tokens = normalizeText(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return 1;
  const hay = normalizeText(text);
  return tokens.filter((t) => hay.includes(t)).length / tokens.length;
}
