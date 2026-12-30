import type { CueDemoProps } from "../../schema";
import { AssetContactSheet } from "./index";

export default function Demo({ locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  const t = (cn: string, en: string) => zh ? cn : en;
  return (
    <div className="w-full max-w-md">
      <AssetContactSheet label={t("建筑摄影选片", "Architecture contact sheet")} assets={[
        { id: "colonnade", title: t("柱廊", "Colonnade"), image: "/demo-art/gallery-colonnade.webp", detail: t("柱廊内景 · 早晨侧光", "Interior colonnade · morning sidelight") },
        { id: "monolith", title: t("立面", "Facade"), image: "/demo-art/reveal-monolith.webp", detail: t("主立面 · 几何投影", "Main facade · geometric shadows") },
        { id: "terrace", title: t("露台", "Terrace"), image: "/demo-art/compare-night.webp", detail: t("观景露台 · 暮色长曝", "Viewing terrace · long exposure at dusk") },
      ]} />
    </div>
  );
}
