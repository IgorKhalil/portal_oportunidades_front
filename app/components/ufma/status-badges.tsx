import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { CatalogLabel } from "@/components/ufma/catalog-label";
import {
  APP_STATUS_LABEL,
  MODALITY_CLASS,
  OPP_STATUS_LABEL,
} from "@/lib/ufma";

export function ModalityTag({ modality }: { modality: string }) {
  return (
    <span
      data-modality={modality}
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        MODALITY_CLASS[modality] ?? "border-border bg-muted text-foreground",
      )}
    >
      <CatalogLabel category="OPPORTUNITY_MODALITY" code={modality} />
    </span>
  );
}

export function ApplicationStatusBadge({ status }: { status: string }) {
  const variant =
    status === "aprovado"
      ? "default"
      : status === "reprovado"
        ? "destructive"
        : "secondary";
  return <Badge variant={variant}>{APP_STATUS_LABEL[status] ?? status}</Badge>;
}

export function OpportunityStatusBadge({ status }: { status: string }) {
  const variant = status === "aberta" ? "default" : "outline";
  return <Badge variant={variant}>{OPP_STATUS_LABEL[status] ?? status}</Badge>;
}
