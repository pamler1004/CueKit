import type { CueDemoProps } from "../../schema";
import { CollectionDisplaySwitch } from "./index";
import { Aperture, FileText, Layers } from "lucide-react";

export default function Demo({ locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  return (
    <div className="w-full max-w-md">
      <CollectionDisplaySwitch labels={zh ? { group: "集合视图", grid: "网格", list: "列表", compact: "紧凑" } : undefined} items={[
        { id: "tests", icon: <Aperture className="size-4" />, label: zh ? "取景测试" : "Viewfinder tests", detail: "WEBP" },
        { id: "notes", icon: <Layers className="size-4" />, label: zh ? "布光记录" : "Lighting notes", detail: "JSON" },
        { id: "brief", icon: <FileText className="size-4" />, label: zh ? "项目简报" : "Project brief", detail: "PDF" },
      ]} />
    </div>
  );
}
