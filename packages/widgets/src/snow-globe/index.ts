import type { ControlDefinition } from "@nw/widget-core";
import { registerWidget, styleControl, colorThemeControl } from "@nw/widget-core";
import { SnowGlobeWidget } from "./widget";
import { snowGlobeSchema, snowGlobeDefaults } from "./schema";

export { SnowGlobeWidget } from "./widget";

const controls: ControlDefinition[] = [
  styleControl,
  colorThemeControl,
  {
    key: "variant",
    label: "Shape",
    labelKo: "모양",
    type: "select",
    defaultValue: "classic",
    options: [
      { value: "classic", label: "Classic", labelKo: "클래식" },
      { value: "oval", label: "Oval", labelKo: "타원형" },
      { value: "frameless", label: "Minimal", labelKo: "미니멀" },
    ],
    group: "appearance",
  },
  {
    key: "scene",
    label: "Scene",
    labelKo: "장면",
    type: "select",
    defaultValue: "trees",
    options: [
      { value: "trees", label: "Pine Trees", labelKo: "소나무" },
      { value: "house", label: "Cabin", labelKo: "오두막" },
      { value: "snowman", label: "Snowman", labelKo: "눈사람" },
    ],
    group: "content",
  },
  {
    key: "snow",
    label: "Snowfall",
    labelKo: "눈송이",
    type: "select",
    defaultValue: "medium",
    options: [
      { value: "light", label: "Light", labelKo: "약하게" },
      { value: "medium", label: "Medium", labelKo: "보통" },
      { value: "heavy", label: "Heavy", labelKo: "펑펑" },
    ],
    group: "content",
  },
  {
    key: "title",
    label: "Caption",
    labelKo: "문구",
    type: "text",
    defaultValue: "Let it snow",
    group: "content",
  },
  {
    key: "interactive",
    label: "Tap to Shake",
    labelKo: "탭하면 흔들기",
    type: "toggle",
    defaultValue: "true",
    group: "content",
  },
];

registerWidget({
  meta: {
    id: "snow-globe",
    name: "Snow Globe",
    description: "A cozy snow globe you can shake, right in your page",
  },
  paramsSchema: snowGlobeSchema,
  defaultParams: snowGlobeDefaults,
  component: SnowGlobeWidget,
  controls,
  nameKo: "스노우볼",
  descriptionKo: "탭하면 눈이 흩날리는 아늑한 스노우볼",
  category: "lifestyle",
  recommendedSize: { width: 300, height: 340 },
});
