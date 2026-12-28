import { useRef, useState } from "react";
import { GlassToastStack, type GlassToastItem } from "./index";

const initial: GlassToastItem[] = [
  { id: "saved", variant: "success", title: "更改已同步到云端" },
  { id: "draft", title: "草稿已保存" },
];
const examples = {
  Default: ["default", "已复制分享链接"],
  Success: ["success", "更改已同步到云端"],
  Warning: ["warning", "存储空间即将用完"],
  Error: ["error", "同步失败，请检查网络"],
  Loading: ["loading", "正在导出文档…"],
  Action: ["default", "对话已归档"],
} as const;
const button = "h-8 rounded-full border border-border bg-card px-3.5 text-[13px] hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[0.96]";

export default function Demo({ compact = false }: { compact?: boolean }) {
  const [items, setItems] = useState(initial);
  const serial = useRef(0);
  function add(item: Omit<GlassToastItem, "id">) {
    const next = { ...item, id: String(++serial.current) };
    setItems(list => [next, ...list].slice(0, 4));
  }
  if (compact) return <GlassToastStack defaultItems={initial} />;
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6 text-foreground">
      <div className="relative flex min-h-[248px] w-full items-start justify-center">
        <GlassToastStack items={items} onDismiss={id => setItems(list => list.filter(item => item.id !== id))} />
        {!items.length && <span className="absolute self-center text-[13px] text-muted-foreground">暂无通知</span>}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {Object.entries(examples).map(([name, [variant, title]]) => (
          <button key={name} type="button" className={button} onClick={() => add({
            variant, title,
            action: name === "Action" ? { label: "撤销", onClick: () => add({ variant: "success", title: "对话已恢复" }) } : undefined,
          })}>{name}</button>
        ))}
        <button type="button" className={button} disabled={!items.length} onClick={() => setItems([])}>清空</button>
      </div>
    </div>
  );
}
