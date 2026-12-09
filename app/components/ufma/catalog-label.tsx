import { useCatalogItems } from "@/hooks/use-portal-data";
import type { CatalogCategory } from "@/services/catalog-service";

export function CatalogLabel({ category, code }: { category: CatalogCategory; code: string }) {
  const { data } = useCatalogItems(category);
  return <>{data?.find((item) => item.code === code)?.label ?? code}</>;
}
