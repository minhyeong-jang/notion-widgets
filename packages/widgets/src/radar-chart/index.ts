import type { ControlDefinition } from "@nw/widget-core";
import { registerWidget, styleControl, colorThemeControl, localeControl } from "@nw/widget-core";
import { RadarChartWidget } from "./widget";
import { radarChartSchema, radarChartDefaults } from "./schema";

export { RadarChartWidget } from "./widget";

const controls: ControlDefinition[] = [
  styleControl,
  colorThemeControl,
  {
    key: "variant",
    label: "Grid",
    labelKo: "격자",
    type: "select",
    defaultValue: "web",
    options: [
      { value: "web", label: "Web", labelKo: "거미줄" },
      { value: "rings", label: "Rings", labelKo: "원형" },
      { value: "minimal", label: "Minimal", labelKo: "미니멀" },
    ],
    group: "appearance",
  },
  {
    key: "title",
    label: "Title",
    labelKo: "제목",
    type: "text",
    defaultValue: "Stats",
    group: "content",
  },
  {
    key: "showTitle",
    label: "Show Title",
    labelKo: "제목 표시",
    type: "toggle",
    defaultValue: "true",
    group: "content",
  },
  {
    key: "labels",
    label: "Labels (comma-separated)",
    labelKo: "항목 (쉼표로 구분)",
    type: "text",
    defaultValue: "Speed,Power,Focus,Skill,Stamina,Luck",
    group: "content",
  },
  {
    key: "values",
    label: "Values (comma-separated)",
    labelKo: "값 (쉼표로 구분)",
    type: "text",
    defaultValue: "80,62,92,70,54,86",
    group: "content",
  },
  {
    key: "max",
    label: "Max value",
    labelKo: "최대값",
    type: "text",
    defaultValue: "100",
    group: "content",
  },
  {
    key: "showValues",
    label: "Show Values",
    labelKo: "값 표시",
    type: "toggle",
    defaultValue: "false",
    group: "content",
  },
  localeControl,
];

registerWidget({
  meta: {
    id: "radar-chart",
    name: "Radar Chart",
    description: "Spider/radar chart for stats, skills, or self-assessment",
  },
  paramsSchema: radarChartSchema,
  defaultParams: radarChartDefaults,
  component: RadarChartWidget,
  controls,
  nameKo: "레이더 차트",
  descriptionKo: "스탯·역량·자기평가를 한눈에 보는 거미줄 차트",
  category: "utility",
  recommendedSize: { width: 340, height: 300 },
});
