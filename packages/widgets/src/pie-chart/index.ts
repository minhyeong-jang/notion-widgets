import type { ControlDefinition } from "@nw/widget-core";
import {
  registerWidget,
  styleControl,
  colorThemeControl,
  localeControl,
} from "@nw/widget-core";
import { PieChartWidget } from "./widget";
import { pieChartSchema, pieChartDefaults } from "./schema";

export { PieChartWidget } from "./widget";

const controls: ControlDefinition[] = [
  styleControl,
  colorThemeControl,
  {
    key: "variant",
    label: "Shape",
    labelKo: "형태",
    type: "select",
    defaultValue: "donut",
    options: [
      { value: "donut", label: "Donut", labelKo: "도넛" },
      { value: "pie", label: "Pie", labelKo: "파이" },
      { value: "half", label: "Half", labelKo: "반원" },
    ],
    group: "appearance",
  },
  {
    key: "data",
    label: "Data (label~value, …)",
    labelKo: "데이터 (항목~값, …)",
    type: "text",
    defaultValue: pieChartDefaults.data,
    group: "content",
  },
  {
    key: "title",
    label: "Title",
    labelKo: "제목",
    type: "text",
    defaultValue: pieChartDefaults.title,
    group: "content",
  },
  {
    key: "showLegend",
    label: "Show legend",
    labelKo: "범례 표시",
    type: "toggle",
    defaultValue: true,
    group: "content",
  },
  {
    key: "showPercent",
    label: "Show percentages",
    labelKo: "퍼센트 표시",
    type: "toggle",
    defaultValue: true,
    group: "content",
  },
  localeControl,
];

registerWidget({
  meta: {
    id: "pie-chart",
    name: "Pie Chart",
    description: "Donut, pie, or half-circle breakdown of your data",
  },
  paramsSchema: pieChartSchema,
  defaultParams: pieChartDefaults,
  component: PieChartWidget,
  controls,
  nameKo: "파이 차트",
  descriptionKo: "데이터를 도넛·파이·반원으로 보여주는 비율 차트",
  category: "utility",
  recommendedSize: { width: 380, height: 240 },
});
