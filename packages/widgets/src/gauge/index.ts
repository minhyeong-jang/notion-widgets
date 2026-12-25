import type { ControlDefinition } from "@nw/widget-core";
import {
  registerWidget,
  styleControl,
  colorThemeControl,
  localeControl,
} from "@nw/widget-core";
import { GaugeWidget } from "./widget";
import { gaugeSchema, gaugeDefaults } from "./schema";

export { GaugeWidget } from "./widget";

const controls: ControlDefinition[] = [
  styleControl,
  colorThemeControl,
  {
    key: "variant",
    label: "Gauge Type",
    labelKo: "게이지 형태",
    type: "select",
    defaultValue: "arc",
    options: [
      { value: "arc", label: "Arc", labelKo: "아크" },
      { value: "needle", label: "Needle", labelKo: "바늘" },
      { value: "segments", label: "Segments", labelKo: "세그먼트" },
    ],
    group: "appearance",
  },
  {
    key: "value",
    label: "Value",
    labelKo: "값",
    type: "text",
    defaultValue: "68",
    group: "content",
  },
  {
    key: "min",
    label: "Min",
    labelKo: "최소",
    type: "text",
    defaultValue: "0",
    group: "content",
  },
  {
    key: "max",
    label: "Max",
    labelKo: "최대",
    type: "text",
    defaultValue: "100",
    group: "content",
  },
  {
    key: "label",
    label: "Label",
    labelKo: "라벨",
    type: "text",
    defaultValue: "",
    group: "content",
  },
  {
    key: "unit",
    label: "Unit",
    labelKo: "단위",
    type: "text",
    defaultValue: "%",
    group: "content",
  },
  {
    key: "showValue",
    label: "Show Value",
    labelKo: "값 표시",
    type: "toggle",
    defaultValue: true,
    group: "content",
  },
  localeControl,
];

registerWidget({
  meta: {
    id: "gauge",
    name: "Gauge",
    description: "Dial gauge for KPIs, metrics, and progress readouts",
  },
  paramsSchema: gaugeSchema,
  defaultParams: gaugeDefaults,
  component: GaugeWidget,
  controls,
  nameKo: "게이지",
  descriptionKo: "KPI·지표·진행률을 다이얼 형태로 보여주는 게이지",
  category: "productivity",
  recommendedSize: { width: 320, height: 240 },
});
