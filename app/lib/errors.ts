const technicalDetails = /csrf|xsrf|\btoken\b|backend|unauthorized|forbidden|internal server|stack trace|exception|sql|jwt|econn|fetch failed|connection refused/i;

function statusMessage(status: number) {
  if (status === 0 || status >= 500) return "Não foi possível concluir agora. Tente novamente em instantes.";
  if (status === 401) return "E-mail ou senha inválidos, ou sua sessão expirou. Confira os dados e tente novamente.";
  if (status === 403) return "Você não tem permissão para realizar essa ação.";
  if (status === 404) return "Não encontramos o que você procura.";
  if (status === 409) return "Não foi possível concluir porque os dados entram em conflito.";
  if (status === 413) return "O conteúdo enviado é muito grande.";
  if (status === 400 || status === 422) return "Confira os dados informados e tente novamente.";
  return "Não foi possível concluir a solicitação. Tente novamente.";
}

export function toUserErrorMessage(error: unknown, fallbackStatus = 0): string {
  const detail = typeof error === "string"
    ? error
    : error && typeof error === "object" && "message" in error && typeof error.message === "string"
      ? error.message
      : "";
  const status = error && typeof error === "object" && "status" in error && typeof error.status === "number"
    ? error.status
    : fallbackStatus;

  if (/Semester range must be positive and ordered/i.test(detail)) return "Informe um intervalo de períodos válido, com início menor ou igual ao final.";
  if (/Candidate filter exceeds/i.test(detail)) return "Nome e curso devem ter no máximo 150 caracteres.";
  if (/Confirmation expired or candidates changed|Selection is already finalized/i.test(detail))
    return "A confirmação expirou ou as candidaturas mudaram. Revise a seleção e tente novamente.";
  if (/Close registrations before concluding review/i.test(detail))
    return "Feche as inscrições antes de concluir a análise.";
  if (/Select only active applications in the current stage/i.test(detail))
    return "Revise sua seleção: somente candidatos ativos desta etapa podem ser selecionados.";
  if (/csrf|xsrf/i.test(detail)) return "Sua solicitação expirou ou não pôde ser validada. Atualize a página e tente novamente.";
  if (detail && !technicalDetails.test(detail) && detail.length <= 220) return detail;
  return statusMessage(status);
}

export function reportGlobalRequestError(error: unknown) {
  if (typeof window === "undefined") return;
  const status = error && typeof error === "object" && "status" in error && typeof error.status === "number"
    ? error.status
    : 0;
  // A missing session is the normal signed-out state; login forms handle 401s inline.
  if (status === 401) return;
  window.dispatchEvent(new CustomEvent("portal:request-error", {
    detail: toUserErrorMessage(error),
  }));
}
