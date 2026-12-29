import { FileText, Inbox, MessageCircleQuestion, ScanLine } from "lucide-react";

export const EXHIBITION_STEPS = [
  {
    id: "inbox",
    label: { zh: "待处理", en: "Inbox" },
    title: { zh: "摄影展简报", en: "Exhibition brief" },
    detail: { zh: "任务停在一个待回答的问题", en: "One question is blocking the run" },
    summary: { zh: "打开等待人工输入的任务。", en: "Open the run that needs human input." },
    image: "/demo-art/gallery-colonnade.webp",
    icon: Inbox,
    components: ["pending-task-inbox"],
  },
  {
    id: "clarify",
    label: { zh: "补齐信息", en: "Clarify" },
    title: { zh: "简报写给谁？", en: "Who is the brief for?" },
    detail: { zh: "受众会决定简报的篇幅和措辞", en: "The audience shapes the length and tone" },
    summary: { zh: "选择受众，也可以留下补充要求。", en: "Choose an audience, with room for an optional note." },
    image: "/demo-art/reveal-monolith.webp",
    icon: MessageCircleQuestion,
    components: ["agent-clarification-card"],
  },
  {
    id: "review",
    label: { zh: "校对引用", en: "Verify" },
    title: { zh: "周六开放至 19:00", en: "Open until 19:00 on Saturday" },
    detail: { zh: "对照场地手册，再决定写进简报", en: "Check the venue handbook before keeping the claim" },
    summary: { zh: "逐条对照断言和原文，记录校对结果。", en: "Compare each claim with its excerpt and record a decision." },
    image: "/demo-art/compare-day.webp",
    icon: ScanLine,
    components: ["citation-review-strip"],
  },
  {
    id: "deliver",
    label: { zh: "采用版本", en: "Deliver" },
    title: { zh: "简报初稿与校对版", en: "Draft and reviewed brief" },
    detail: { zh: "选择版本，保留一次撤销机会", en: "Adopt a version with a short undo window" },
    summary: { zh: "对照两个版本。采用后，15 秒内可以撤销。", en: "Compare two versions. An adoption can be undone for 15 seconds." },
    image: "/demo-art/compare-night.webp",
    icon: FileText,
    components: ["artifact-version-compare", "undo-action-notice"],
  },
] as const;
