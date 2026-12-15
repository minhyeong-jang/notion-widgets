import type { ControlDefinition } from "@nw/widget-core";
import { registerWidget, styleControl, colorThemeControl } from "@nw/widget-core";
import { TrendWidget } from "./widget";
import { trendSchema, trendDefaults } from "./schema";

export { TrendWidget } from "./widget";

const controls: ControlDefinition[] = [
  styleControl,
  colorThemeControl,
  {
    key: "variant",
    label: "Variant",
    labelKo: "형태",
    type: "select",
    defaultValue: "area",
    options: [
      { value: "area", label: "Area", labelKo: "영역" },
      { value: "line", label: "Line", labelKo: "라인" },
      { value: "stepped", label: "Stepped", labelKo: "계단" },
    ],
    group: "appearance",
  },
  {
    key: "data",
    label: "Data (comma-separated)",
    labelKo: "데이터 (쉼표 구분)",
    type: "text",
    defaultValue: "4,7,5,9,8,12,10,14",
    group: "content",
  },
  {
    key: "label",
    label: "Label",
    labelKo: "라벨",
    type: "text",
    defaultValue: "Trend",
    group: "content",
  },
  {
    key: "unit",
    label: "Unit",
    labelKo: "단위",
    type: "text",
    defaultValue: "",
    group: "content",
  },
  {
    key: "showValue",
    label: "Show Value & Change",
    labelKo: "값·변화량 표시",
    type: "toggle",
    defaultValue: true,
    group: "content",
  },
];

registerWidget({
  meta: {
    id: "trend",
    name: "Trend Chart",
    description: "Plot any series of numbers as a smooth line or area chart — track weight, savings, steps, or any metric over time",
  },
  paramsSchema: trendSchema,
  defaultParams: trendDefaults,
  component: TrendWidget,
  controls,
  nameKo: "추세 그래프",
  descriptionKo: "숫자 추이를 부드러운 라인·영역 그래프로 — 체중·저축·걸음 등 지표 변화 추적",
  category: "utility",
  recommendedSize: { width: 340, height: 200 },
});
