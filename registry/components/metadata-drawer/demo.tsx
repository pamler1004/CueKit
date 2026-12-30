import type { CueDemoProps } from "../../schema";
import { MetadataDrawer } from "./index";

export default function Demo({ locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  const t = (cn: string, en: string) => zh ? cn : en;
  return (
    <div className="w-full max-w-md">
      <MetadataDrawer defaultOpen title={t("底片参数", "Frame metadata")} summary="north-gallery-04.webp" facts={[
        { id: "frame", label: t("像素尺寸", "Dimensions"), value: "1920 × 1280" },
        { id: "size", label: t("文件大小", "File size"), value: "184 KB" },
        { id: "profile", label: t("色彩配置", "Color profile"), value: "Display P3" },
        { id: "revision", label: t("修订", "Revision"), value: "04 / 06" },
      ]} />
    </div>
  );
}
