import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { PendingTaskInbox, type PendingTask } from "./index";

export default function Demo({ compact = false, locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  const [opened, setOpened] = React.useState<string>();
  const list: PendingTask[] = [
    { id: "brief", kind: "question", title: zh ? "摄影展简报" : "Exhibition brief", description: zh ? "选择简报受众" : "Choose an audience" },
    { id: "archive", kind: "approval", title: zh ? "归档参考资料" : "Archive references", description: zh ? "确认目标文件夹" : "Confirm the destination" },
    { id: "index", kind: "retry", title: zh ? "索引展品记录" : "Index gallery records", description: zh ? "服务超时" : "Service timed out" },
  ];
  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-2">
      <PendingTaskInbox
        title={zh ? "待你处理" : "Needs your attention"}
        items={list}
        onOpen={(item) => setOpened(item.title)}
        onValueChange={() => setOpened(undefined)}
        labels={zh ? { all: "全部任务", question: "待补问", approval: "待授权", retry: "可重试", filter: "按任务状态筛选", empty: "当前没有这类任务。" } : undefined}
      />
      {!compact && <p role="status" className="min-h-5 text-xs text-muted-foreground">{opened && (zh ? `已选中 · ${opened}` : `Selected · ${opened}`)}</p>}
    </div>
  );
}
