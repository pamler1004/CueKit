import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  "slug": "artifact-version-compare",
  "componentName": "ArtifactVersionCompare",
  "category": "ai-workflow",
  "name": {
    "zh": "产物版本对照",
    "en": "Artifact Version Compare"
  },
  "description": {
    "zh": "并排查看同一篇文档的两个版本，切换对照对象并选择采用哪个版本。",
    "en": "Compare two text versions of an artifact side by side and select which version to adopt."
  },
  "dependencies": [
    "lucide-react"
  ],
  "usage": "import { ArtifactVersionCompare } from \"@/components/cuekit/artifact-version-compare\";\n\n<ArtifactVersionCompare\n  title=\"brief.md\"\n  versions={[\n    { id: \"v1\", name: \"Draft\", content: \"Open Saturday.\" },\n    { id: \"v2\", name: \"Reviewed\", content: \"Open 10:00–19:00 on Saturday.\" },\n  ]}\n  adoptedId={activeVersionId}\n  onAdopt={(version) => adoptVersion(version.id)}\n/>",
  "recreationPrompt": "Build a React two-column comparison for short text snapshots. Each pane has a labeled version selector with the other pane’s version excluded. Clearly mark the version adopted by the host and emit adoption callbacks independently of compare selection.",
  "props": [
    {
      "name": "title",
      "type": "string",
      "description": {
        "zh": "产物名称",
        "en": "Artifact name"
      }
    },
    {
      "name": "versions",
      "type": "readonly ArtifactVersion[]",
      "description": {
        "zh": "文字版本、标识与可选说明",
        "en": "Text snapshots, stable IDs, and optional details"
      }
    },
    {
      "name": "value / defaultValue",
      "type": "VersionPair",
      "description": {
        "zh": "受控或初始配对",
        "en": "Controlled or initial comparison pair"
      }
    },
    {
      "name": "onValueChange",
      "type": "(pair: VersionPair) => void",
      "description": {
        "zh": "切换对照对象时触发",
        "en": "Reports comparison pair changes"
      }
    },
    {
      "name": "adoptedId / onAdopt",
      "type": "string / (version: ArtifactVersion) => void",
      "description": {
        "zh": "当前采用版本和选择回调",
        "en": "Current adopted version and adoption callback"
      }
    },
    {
      "name": "labels",
      "type": "Partial<VersionCompareLabels>",
      "description": {
        "zh": "覆盖版本选择与采用文案",
        "en": "Overrides selectors and adoption copy"
      }
    }
  ],
  "discovery": {
    "category": "workflow",
    "useCases": [
      "比较 AI 生成文件的两个文本版本",
      "Choose between draft and reviewed artifact versions"
    ],
    "searchTerms": [
      "产物版本",
      "版本对照",
      "采用版本",
      "草稿和校对",
      "artifact version",
      "version compare",
      "adopt version",
      "text snapshots"
    ],
    "visualTags": [
      "neutral",
      "card",
      "comparison",
      "dark-light"
    ],
    "interactions": [
      "select",
      "compare",
      "adopt"
    ],
    "caveat": "Designed for short text snapshots. It does not compute line diffs, store version history, or write files."
  },
  "stageHeight": 340
};
