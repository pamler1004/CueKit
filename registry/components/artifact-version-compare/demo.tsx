import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { ArtifactVersionCompare } from "./index";

export default function Demo({ compact = false, locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  const [adopted, setAdopted] = React.useState("v1");
  const versions = compact ? [
    { id: "v1", name: zh ? "初稿" : "Draft", content: zh ? "一场建筑摄影展。" : "An architectural photo exhibit." },
    { id: "v2", name: zh ? "校对版" : "Reviewed", content: zh ? "用 12 张照片记录建筑与光。" : "Architecture and light in 12 photographs." },
  ] : [
    { id: "v1", name: zh ? "初稿" : "Draft", description: "09:20", content: zh ? "展览介绍建筑摄影的不同视角。" : "The exhibit introduces different approaches to architectural photography." },
    { id: "v2", name: zh ? "校对版" : "Reviewed", description: "09:35", content: zh ? "展览用 12 张摄影作品呈现建筑与光线的关系。周六开放至 19:00。" : "Across 12 photographs, the exhibit explores architecture and light. Open until 19:00 on Saturdays." },
    { id: "v3", name: zh ? "短版" : "Concise", description: "09:42", content: zh ? "12 张照片，观看光如何穿过建筑。" : "See how light travels through buildings in 12 photographs." },
  ];

  return (
    <ArtifactVersionCompare
      title="exhibition-brief.md"
      versions={versions}
      adoptedId={adopted}
      onAdopt={(version) => setAdopted(version.id)}
      labels={zh ? { left: "左侧版本", right: "右侧版本", adopt: "采用", adopted: "已采用", empty: "暂无版本。" } : undefined}
    />
  );
}
