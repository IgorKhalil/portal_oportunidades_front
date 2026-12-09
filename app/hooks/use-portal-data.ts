import type { CandidateFilters } from "@/services/application-service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api";
import { usePortalSession } from "@/hooks/use-portal-session";
import { applicationService, type Application, type SelectionPreview, type StatusHistoryEntry } from "@/services/application-service";
import { administrationService } from "@/services/administration-service";
import { followingService } from "@/services/following-service";
import { opportunityService, type Opportunity, type PublicOpportunitySummary } from "@/services/opportunity-service";
import { profileService, type RecruiterProfile, type StudentProfile } from "@/services/profile-service";
import { catalogService, type CatalogCategory } from "@/services/catalog-service";
import type { PublicOpportunityFilters } from "@/services/opportunity-service";
import type { ApplicationRow, FollowedRow, OpportunityRow, ProfileRow } from "@/lib/ufma";

const opportunityStatuses: Record<string, string> = { PUBLISHED: "aberta", CLOSED: "encerrada", DRAFT: "rascunho", PENDING_APPROVAL: "pendente", REJECTED: "rejeitada" };
const applicationStatuses: Record<string, string> = { SUBMITTED: "em_analise", UNDER_REVIEW: "em_analise", APPROVED: "aprovado", REJECTED: "reprovado", CANCELLED: "cancelada" };

function mapOpportunity(item: Opportunity | PublicOpportunitySummary): OpportunityRow {
  return {
    ...item,
    id: String(item.id),
    institution: "",
    recruiter: "",
    modality: item.modality,
    area: item.area ?? "",
    location: item.location ?? "",
    description: ("description" in item ? item.description : undefined) ?? "",
    requirements: ("requirements" in item ? item.requirements : undefined) ?? "",
    deadline: item.registrationEndsAt,
    registrationStartsAt: item.registrationStartsAt,
    slots: item.vacancyCount,
    compensation: "",
    status: opportunityStatuses[item.status] ?? item.status,
    stages: [],
  };
}

function mapApplication(item: Application): ApplicationRow {
  return {
    ...item,
    id: String(item.id),
    opportunityId: String(item.opportunity.id),
    studentId: item.studentId,
    candidateName: item.candidate?.name ?? "",
    candidateEmail: item.candidate?.email ?? "",
    course: item.candidate?.course ?? "",
    candidate: item.candidate ? { ...item.candidate, experiences: item.candidate.experiences ?? [] } : undefined,
    appliedAt: item.appliedAt,
    createdAt: item.createdAt,
    selectionStage: item.selectionStage,
    stageIndex: item.selectionStage === "INTERVIEW" ? 1 : item.selectionStage === "FINALIZED" ? 2 : 0,
    status: item.selectionStage === "INTERVIEW" && item.status === "UNDER_REVIEW" ? "em_entrevista" : applicationStatuses[item.status] ?? item.status,
    opportunity: item.opportunity,
  };
}

function useSessionId(role: "STUDENT" | "RECRUITER") {
  const { session, status } = usePortalSession();
  const id = session?.roles.includes(role) ? session.id : undefined;
  return { session, id, status };
}

function useWrite<TData, TVariables>(mutationFn: (variables: TVariables) => Promise<TData>, invalidations: readonly (readonly unknown[])[], options: { onSuccess?: (data: TData) => void } = {}) {
  const queryClient = useQueryClient();
  return useMutation<TData, Error, TVariables>({
    mutationFn,
    onSuccess: async (data) => {
      await Promise.all(invalidations.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
      options.onSuccess?.(data);
    },
  });
}

export function useCatalogItems(category: CatalogCategory, includeInactive = false) {
  return useQuery({
    queryKey: ["catalogs", category, includeInactive],
    enabled: typeof window !== "undefined",
    queryFn: () => catalogService.list(category, includeInactive),
    staleTime: 5 * 60_000,
  });
}

export function useCreateCatalogItem() {
  const { session } = usePortalSession();
  return useWrite(async (input: { category: CatalogCategory; code: string; label: string }) => {
    if (!session?.roles.includes("ADMIN")) throw new ApiError(session ? 403 : 401, "Esta operação é exclusiva para administradores.");
    return catalogService.create(input.category, { code: input.code, label: input.label });
  }, [["catalogs"]]);
}

export function useUpdateCatalogItem() {
  const { session } = usePortalSession();
  return useWrite(async (input: { category: CatalogCategory; code: string; label: string; active?: boolean }) => {
    if (!session?.roles.includes("ADMIN")) throw new ApiError(session ? 403 : 401, "Esta operação é exclusiva para administradores.");
    return catalogService.update(input.category, input.code, { label: input.label, active: input.active });
  }, [["catalogs"]]);
}

export function usePublicOpportunities(filters: PublicOpportunityFilters = {}) {
  return useQuery({
    queryKey: ["opportunities", "public", filters],
    enabled: typeof window !== "undefined",
    queryFn: async () => {
      const page = await opportunityService.listPublic({ ...filters, limit: filters.limit ?? 20 });
      return { ...page, items: page.items.map(mapOpportunity) };
    },
  });
}

export function usePublicOpportunity(id: string) {
  return useQuery({
    queryKey: ["opportunities", "public", id],
    enabled: typeof window !== "undefined" && /^[1-9]\d*$/.test(id),
    queryFn: async () => mapOpportunity(await opportunityService.getPublic(id)),
  });
}

export function useOwnedOpportunities(filterStatus?: string) {
  const { session, id, status } = useSessionId("RECRUITER");
  return useQuery({
    queryKey: ["opportunities", "owned", id, filterStatus],
    enabled: typeof window !== "undefined" && status !== "loading",
    queryFn: async () => {
      if (!session) throw new ApiError(401, "Entre para ver suas oportunidades.");
      if (!id) throw new ApiError(403, "Esta área é exclusiva para recrutadores.");
      const rows = await opportunityService.listOwned(id);
      return rows.map(mapOpportunity).filter((row) => !filterStatus || row.status === filterStatus);
    },
  });
}

export function useStudentProfile() {
  const { session, id, status } = useSessionId("STUDENT");
  return useQuery<ProfileRow>({
    queryKey: ["profile", "student", id],
    enabled: typeof window !== "undefined" && status !== "loading",
    queryFn: async () => {
      if (!session) throw new ApiError(401, "Entre como aluno para ver seu perfil.");
      if (!id) throw new ApiError(403, "Esta área é exclusiva para alunos.");
      const profile = await profileService.student(id);
      return { ...profile, role: "aluno", bio: profile.summary ?? "", organization: "", sector: "" };
    },
  });
}

export function useCandidateProfile(opportunityId: number, applicationId: number) {
  const { session, id, status } = useSessionId("RECRUITER");
  return useQuery({
    queryKey: ["candidate", id, opportunityId, applicationId],
    enabled: typeof window !== "undefined" && status !== "loading" && opportunityId > 0 && applicationId > 0,
    queryFn: async () => {
      if (!session || !id) throw new ApiError(403, "Entre como recrutador para consultar candidatos.");
      return applicationService.candidate(id, opportunityId, applicationId);
    },
  });
}

export function usePublicRecruiterProfile(recruiterId: number) {
  return useQuery<ProfileRow>({
    queryKey: ["profile", "public-recruiter", recruiterId],
    enabled: typeof window !== "undefined" && recruiterId > 0,
    queryFn: async () => {
      const profile: RecruiterProfile = await profileService.publicRecruiter(recruiterId);
      return { ...profile, name: profile.name, email: "", organization: profile.organizationName ?? "", sector: profile.type, role: "recrutador", status: profile.authorized ? "authorized" : "pending", bio: profile.description ?? "", focusArea: profile.focusArea ?? "", website: profile.website ?? "" };
    },
  });
}

export function useRecruiterProfile() {
  const { session, id, status } = useSessionId("RECRUITER");
  return useQuery<ProfileRow>({
    queryKey: ["profile", "recruiter", id],
    enabled: typeof window !== "undefined" && status !== "loading",
    queryFn: async () => {
      if (!session) throw new ApiError(401, "Entre como recrutador para ver seu perfil.");
      if (!id) throw new ApiError(403, "Esta área é exclusiva para recrutadores.");
      const profile = await profileService.recruiter(id);
      return { ...profile, name: profile.name, email: session.email, organization: profile.organizationName ?? "", sector: profile.type, role: "recrutador", phone: "", bio: profile.description ?? "", focusArea: profile.focusArea ?? "", website: profile.website ?? "" };
    },
  });
}

export function useStudentApplications(page: number, size = 20) {
  const { session, id, status } = useSessionId("STUDENT");
  return useQuery({
    queryKey: ["applications", "student", id, page, size],
    enabled: typeof window !== "undefined" && status !== "loading",
    queryFn: async () => {
      if (!session) throw new ApiError(401, "Entre para consultar suas candidaturas.");
      if (!id) throw new ApiError(403, "Esta área é exclusiva para alunos.");
      const result = await applicationService.listStudent(id, page, size);
      return { ...result, items: result.items.map(mapApplication) };
    },
  });
}

export function useStudentApplicationForOpportunity(opportunityId: number) {
  const { session, id, status } = useSessionId("STUDENT");
  return useQuery<ApplicationRow | undefined>({
    queryKey: ["applications", "student", id, "opportunity", opportunityId],
    enabled: typeof window !== "undefined" && status !== "loading" && Boolean(session && id && opportunityId > 0),
    queryFn: async () => {
      if (!session || !id) throw new ApiError(401, "Entre como aluno para consultar sua candidatura.");
      const page = await applicationService.listStudent(id, 0, 100);
      const existing = page.items.find((application) => application.opportunity.id === opportunityId);
      return existing ? mapApplication(existing) : undefined;
    },
  });
}

export function useStudentApplication(applicationId: number) {
  const { session, id, status } = useSessionId("STUDENT");
  return useQuery({
    queryKey: ["applications", "student", id, applicationId],
    enabled: typeof window !== "undefined" && status !== "loading" && applicationId > 0,
    queryFn: async () => {
      if (!session) throw new ApiError(401, "Entre para ver esta candidatura.");
      if (!id) throw new ApiError(403, "Esta área é exclusiva para alunos.");
      return mapApplication(await applicationService.getStudent(id, applicationId));
    },
  });
}

export function useRecruiterApplications(opportunityId: number, page: number, size = 20, filters: CandidateFilters = {}) {
  const { session, id, status } = useSessionId("RECRUITER");
  return useQuery({
    queryKey: ["applications", "recruiter", id, opportunityId, page, size, filters],
    enabled: typeof window !== "undefined" && status !== "loading" && opportunityId > 0,
    queryFn: async () => {
      if (!session) throw new ApiError(401, "Entre para consultar candidaturas.");
      if (!id) throw new ApiError(403, "Esta área é exclusiva para recrutadores.");
      const result = await applicationService.listCandidates(id, opportunityId, page, size, filters);
      return { ...result, items: result.items.map(mapApplication) };
    },
  });
}

export function useFollowingList() {
  const { session, id, status } = useSessionId("STUDENT");
  return useQuery<FollowedRow[]>({
    queryKey: ["following", "list", id],
    enabled: typeof window !== "undefined" && status !== "loading",
    queryFn: async () => {
      if (!session || !id) throw new ApiError(401, "Entre como aluno para consultar recrutadores seguidos.");
      const recruiters = await followingService.list(id);
      return recruiters.map((recruiter) => ({
        id: String(recruiter.id),
        name: recruiter.name,
        type: recruiter.type,
        kind: recruiter.type,
        sector: recruiter.type,
      }));
    },
    retry: false,
  });
}

export function useApplicationStatusHistory(opportunityId: number, applicationId: number) {
  const { session, id, status } = useSessionId("RECRUITER");
  return useQuery<StatusHistoryEntry[]>({
    queryKey: ["applications", "status-history", id, opportunityId, applicationId],
    enabled: typeof window !== "undefined" && status !== "loading" && opportunityId > 0 && applicationId > 0,
    queryFn: async () => {
      if (!session || !id) throw new ApiError(401, "Entre como recrutador para consultar o histórico.");
      return applicationService.statusHistory(id, opportunityId, applicationId);
    },
  });
}

export function useOpportunitySelection(opportunityId: number) {
  const { session, id, status } = useSessionId("RECRUITER");
  return useQuery({
    queryKey: ["selection", id, opportunityId],
    enabled: typeof window !== "undefined" && status !== "loading" && opportunityId > 0,
    queryFn: async () => {
      if (!session || !id) throw new ApiError(403, "Entre como recrutador para acompanhar a seleção.");
      return applicationService.selection(id, opportunityId);
    },
  });
}

export function useCloseRegistrations(opportunityId: number) {
  const { id } = useSessionId("RECRUITER");
  return useWrite(async () => {
    if (!id) throw new ApiError(403, "Entre como recrutador para fechar as inscrições.");
    return applicationService.closeRegistrations(id, opportunityId);
  }, [["selection"], ["opportunities"]]);
}

export function usePreviewSelection(opportunityId: number) {
  const { id } = useSessionId("RECRUITER");
  return useMutation({ mutationFn: async (selected: number[]) => {
    if (!id) throw new ApiError(403, "Entre como recrutador para concluir a etapa.");
    return applicationService.previewSelection(id, opportunityId, selected);
  }});
}

export function useConfirmSelection(opportunityId: number) {
  const { id } = useSessionId("RECRUITER");
  return useWrite(async (preview: SelectionPreview) => {
    if (!id) throw new ApiError(403, "Entre como recrutador para concluir a etapa.");
    return applicationService.confirmSelection(id, opportunityId, preview.selected.map((item) => item.applicationId), preview.confirmationToken);
  }, [["selection"], ["applications"], ["opportunities"]]);
}

export function useStudentSelection(applicationId: number) {
  const { id, status } = useSessionId("STUDENT");
  return useQuery({
    queryKey: ["selection", "student", id, applicationId],
    enabled: typeof window !== "undefined" && status !== "loading" && applicationId > 0,
    queryFn: async () => {
      if (!id) throw new ApiError(403, "Entre como aluno para acompanhar sua candidatura.");
      return applicationService.studentSelection(id, applicationId);
    },
  });
}

export function useAdminPendingRecruiters(page: number, size = 20) {
  const { session, status } = usePortalSession();
  return useQuery({
    queryKey: ["administration", "pending-recruiters", page, size],
    enabled: typeof window !== "undefined" && status !== "loading",
    queryFn: async () => {
      if (!session?.roles.includes("ADMIN")) throw new ApiError(403, "Esta área é exclusiva para administradores.");
      return administrationService.pendingRecruiters(page, size);
    },
  });
}

export function useAdminUsers(page: number, size = 20) {
  const { session, status } = usePortalSession();
  return useQuery({
    queryKey: ["administration", "users", page, size],
    enabled: typeof window !== "undefined" && status !== "loading",
    queryFn: async () => {
      if (!session?.roles.includes("ADMIN")) throw new ApiError(403, "Esta área é exclusiva para administradores.");
      return administrationService.listUsers(page, size);
    },
  });
}

export function useAdminOpportunities(page: number, size = 20) {
  const { session, status } = usePortalSession();
  return useQuery({
    queryKey: ["administration", "opportunities", page, size],
    enabled: typeof window !== "undefined" && status !== "loading",
    queryFn: async () => {
      if (!session?.roles.includes("ADMIN")) throw new ApiError(403, "Esta área é exclusiva para administradores.");
      const result = await administrationService.listOpportunities(page, size);
      return { ...result, content: result.content.map(mapOpportunity) };
    },
  });
}

export function useModerateOpportunity() {
  return useWrite(async (input: { opportunityId: number; action: "close" | "remove" }) => input.action === "close"
    ? administrationService.closeOpportunity(input.opportunityId)
    : administrationService.removeOpportunity(input.opportunityId),
  [["administration", "opportunities"], ["opportunities", "public"]]);
}

export function useSetUserSuspension() {
  return useWrite(async (input: { userId: number; suspended: boolean }) => input.suspended
    ? administrationService.suspendUser(input.userId)
    : administrationService.reactivateUser(input.userId),
  [["administration", "users"]]);
}

export function useFollowingStatus(recruiterId?: number) {
  const { session, id } = useSessionId("STUDENT");
  return useQuery({
    queryKey: ["following", id, recruiterId],
    enabled: typeof window !== "undefined" && Boolean(id && recruiterId),
    queryFn: async () => {
      if (!id || !recruiterId) throw new ApiError(401, "Entre como aluno para consultar seguidores.");
      return followingService.check(id, recruiterId);
    },
  });
}

export function useCreateOpportunity(options?: { onSuccess?: () => void }) {
  const { session, id } = useSessionId("RECRUITER");
  return useWrite(async (input: { title: string; description: string; requirements?: string; modality: string; area?: string; location: string; slots: number; registrationStartsAt: string; registrationEndsAt: string }) => {
    if (!session) throw new ApiError(401, "Entre como recrutador para criar oportunidades.");
    if (!id) throw new ApiError(403, "Esta operação é exclusiva para recrutadores.");
    return opportunityService.create(id, { title: input.title, description: input.description, requirements: input.requirements, modality: input.modality, area: input.area, location: input.location, vacancyCount: input.slots, registrationStartsAt: `${input.registrationStartsAt}T00:00:00.000Z`, registrationEndsAt: `${input.registrationEndsAt}T23:59:59.999Z` });
  }, [["opportunities", "owned"]], { onSuccess: options?.onSuccess });
}

export function useUpdateOpportunity(options?: { onSuccess?: () => void }) {
  const { session, id } = useSessionId("RECRUITER");
  return useWrite(async (input: { id: number; title: string; description: string; requirements?: string; modality: string; area?: string; location: string; slots: number; registrationStartsAt: string; registrationEndsAt: string }) => {
    if (!session) throw new ApiError(401, "Entre como recrutador para editar oportunidades.");
    if (!id) throw new ApiError(403, "Esta operação é exclusiva para recrutadores.");
    return opportunityService.update(id, input.id, { title: input.title, description: input.description, requirements: input.requirements, modality: input.modality, area: input.area, location: input.location, vacancyCount: input.slots, registrationStartsAt: `${input.registrationStartsAt}T00:00:00.000Z`, registrationEndsAt: `${input.registrationEndsAt}T23:59:59.999Z` });
  }, [["opportunities", "owned"]], { onSuccess: options?.onSuccess });
}

export function usePublishOpportunity() {
  const { session, id } = useSessionId("RECRUITER");
  return useWrite(async (opportunityId: number) => {
    if (!session) throw new ApiError(401, "Entre como recrutador para publicar oportunidades.");
    if (!id) throw new ApiError(403, "Esta operação é exclusiva para recrutadores.");
    return opportunityService.publish(id, opportunityId);
  }, [["opportunities", "owned"], ["opportunities", "public"]]);
}

export function useCloseOpportunity() {
  const { session, id } = useSessionId("RECRUITER");
  return useWrite(async (opportunityId: number) => {
    if (!session) throw new ApiError(401, "Entre como recrutador para encerrar oportunidades.");
    if (!id) throw new ApiError(403, "Esta operação é exclusiva para recrutadores.");
    return opportunityService.close(id, opportunityId);
  }, [["opportunities", "owned"], ["opportunities", "public"]]);
}

export function useUpdateStudentProfile(options?: { onSuccess?: () => void }) {
  const { session, id } = useSessionId("STUDENT");
  return useWrite(async (input: { registrationNumber: string; course: string; semester?: number | null; phone?: string; summary?: string; skills?: string; interests?: string; experiences: NonNullable<ProfileRow["experiences"]> }) => {
    if (!session) throw new ApiError(401, "Entre como aluno para atualizar seu perfil.");
    if (!id) throw new ApiError(403, "Esta operação é exclusiva para alunos.");
    return profileService.updateStudent(id, input);
  }, [["profile", "student"]], { onSuccess: options?.onSuccess });
}

export function useUpdateRecruiterProfile(options?: { onSuccess?: () => void }) {
  const { session, id } = useSessionId("RECRUITER");
  return useWrite(async (input: { organizationName?: string; type: string; description?: string; focusArea?: string; website?: string }) => {
    if (!session) throw new ApiError(401, "Entre como recrutador para atualizar seu perfil.");
    if (!id) throw new ApiError(403, "Esta operação é exclusiva para recrutadores.");
    return profileService.updateRecruiter(id, input);
  }, [["profile", "recruiter"]], { onSuccess: options?.onSuccess });
}

export function useApplyToOpportunity() {
  const { session, id } = useSessionId("STUDENT");
  const queryClient = useQueryClient();
  return useWrite(async (opportunityId: number) => {
    if (!session) throw new ApiError(401, "Entre como aluno para se candidatar.");
    if (!id) throw new ApiError(403, "Esta operação é exclusiva para alunos.");
    return applicationService.apply(opportunityId, id);
  }, [["applications", "student"]], {
    onSuccess: (application) => {
      queryClient.setQueryData(["applications", "student", id, "opportunity", application.opportunity.id], mapApplication(application));
    },
  });
}

export function useCancelApplication() {
  const { session, id } = useSessionId("STUDENT");
  return useWrite(async (applicationId: number) => {
    if (!session) throw new ApiError(401, "Entre como aluno para cancelar a candidatura.");
    if (!id) throw new ApiError(403, "Esta operação é exclusiva para alunos.");
    return applicationService.cancel(id, applicationId);
  }, [["applications", "student"]]);
}

export function useSetRecruiterFollowing() {
  const { session, id } = useSessionId("STUDENT");
  return useWrite(async (input: { recruiterId: number; following: boolean }) => {
    if (!session) throw new ApiError(401, "Entre como aluno para seguir recrutadores.");
    if (!id) throw new ApiError(403, "Esta operação é exclusiva para alunos.");
    if (input.following) return followingService.follow(id, input.recruiterId);
    return followingService.unfollow(id, input.recruiterId);
  }, [["following"]]);
}

export function useAuthorizeRecruiter() {
  const { session } = usePortalSession();
  return useWrite(async (recruiterId: number) => {
    if (!session) throw new ApiError(401, "Entre como administrador para autorizar recrutadores.");
    if (!session.roles.includes("ADMIN")) throw new ApiError(403, "Esta operação é exclusiva para administradores.");
    return administrationService.authorizeRecruiter(recruiterId);
  }, [["profile"], ["administration", "pending-recruiters"]]);
}
