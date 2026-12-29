import { CUE_CATEGORIES, type CueCategoryId } from "@registry/schema";

export interface CatalogState {
  category: CueCategoryId | null;
  view: "grid" | "feed" | "list";
  query: string;
}

export function readCatalogState(search: string): CatalogState {
  const params = new URLSearchParams(search);
  const category = CUE_CATEGORIES.find((item) => item.id === params.get("category"));
  const view = params.get("view");
  return {
    category: category?.id ?? null,
    view: view === "feed" || view === "list" ? view : "grid",
    query: params.get("q") ?? "",
  };
}

export function catalogHref({ category, view = "grid", query = "" }: Partial<CatalogState> = {}) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (view !== "grid") params.set("view", view);
  if (query) params.set("q", query);
  const search = params.toString();
  return search ? `/components?${search}` : "/components";
}

export function catalogDetailHref(slug: string, state?: CatalogState) {
  const location = state && catalogHref(state);
  const search = location?.slice("/components".length) ?? "";
  return `/components/${slug}${search}`;
}
