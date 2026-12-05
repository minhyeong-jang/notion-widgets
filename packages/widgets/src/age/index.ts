import type { ControlDefinition } from "@nw/widget-core";
import { registerWidget, localeControl, styleControl, colorThemeControl } from "@nw/widget-core";
import { AgeWidget } from "./widget";
import { ageSchema, ageDefaults } from "./schema";

export { AgeWidget } from "./widget";

const controls: ControlDefinition[] = [
  styleControl,
  colorThemeControl,
  localeControl,
  {
    key: "variant",
    label: "Layout",
    labelKo: "형태",
    type: "select",
    defaultValue: "big",
    options: [
      { value: "big", label: "Big" },
      { value: "ring", label: "Ring" },
      { value: "stats", label: "Stats" },
    ],
    group: "content",
  },
  {
    key: "birthDate",
    label: "Birth date",
    labelKo: "생년월일",
    type: "date",
    defaultValue: "2000-01-01",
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
    key: "showBirthday",
    label: "Show next birthday",
    labelKo: "다음 생일 표시",
    type: "toggle",
    defaultValue: true,
    group: "content",
  },
  {
    key: "showTotalDays",
    label: "Show days lived",
    labelKo: "산 날수 표시",
    type: "toggle",
    defaultValue: true,
    group: "content",
  },
];

registerWidget({
  meta: {
    id: "age",
    name: "Age Calculator",
    description: "Your exact age in years, months and days — plus a countdown to the next birthday",
  },
  paramsSchema: ageSchema,
  defaultParams: ageDefaults,
  component: AgeWidget,
  controls,
  nameKo: "나이 계산기",
  descriptionKo: "생년월일로 정확한 나이(년·월·일)와 다음 생일까지 남은 날을 보여줘요",
  category: "lifestyle",
  recommendedSize: { width: 360, height: 300 },
});
