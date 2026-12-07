import type { ControlDefinition } from "@nw/widget-core";
import { registerWidget, localeControl, styleControl, colorThemeControl } from "@nw/widget-core";
import { YearDotsWidget } from "./widget";
import { yearDotsSchema, yearDotsDefaults } from "./schema";

export { YearDotsWidget } from "./widget";

const controls: ControlDefinition[] = [
  styleControl,
  colorThemeControl,
  {
    key: "variant",
    label: "Granularity",
    labelKo: "단위",
    type: "select",
    defaultValue: "days",
    options: [
      { value: "days", label: "Days", labelKo: "일" },
      { value: "weeks", label: "Weeks", labelKo: "주" },
      { value: "months", label: "Months", labelKo: "월" },
    ],
    group: "appearance",
  },
  {
    key: "shape",
    label: "Shape",
    labelKo: "모양",
    type: "select",
    defaultValue: "circle",
    options: [
      { value: "circle", label: "Circle", labelKo: "원형" },
      { value: "square", label: "Square", labelKo: "사각형" },
    ],
    group: "appearance",
  },
  localeControl,
  {
    key: "showHeader",
    label: "Show Year & Percent",
    labelKo: "연도·퍼센트 표시",
    type: "toggle",
    defaultValue: "true",
    group: "content",
  },
  {
    key: "showLabel",
    label: "Show Days Left",
    labelKo: "남은 일수 표시",
    type: "toggle",
    defaultValue: "true",
    group: "content",
  },
];

registerWidget({
  meta: {
    id: "year-dots",
    name: "Year in Dots",
    description: "A dot grid showing how much of the year has passed",
  },
  paramsSchema: yearDotsSchema,
  defaultParams: yearDotsDefaults,
  component: YearDotsWidget,
  controls,
  nameKo: "올해 도트 그리드",
  descriptionKo: "올해가 얼마나 지났는지 한눈에 보여주는 도트 그리드",
  category: "time",
  recommendedSize: { width: 360, height: 440 },
});
