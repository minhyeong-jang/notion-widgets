import type { ControlDefinition } from "@nw/widget-core";
import { registerWidget, styleControl, colorThemeControl, localeControl } from "@nw/widget-core";
import { BudgetWidget } from "./widget";
import { budgetSchema, budgetDefaults } from "./schema";

export { BudgetWidget } from "./widget";

const controls: ControlDefinition[] = [
  styleControl,
  colorThemeControl,
  {
    key: "variant",
    label: "Variant",
    labelKo: "형태",
    type: "select",
    defaultValue: "bar",
    options: [
      { value: "bar", label: "Bar", labelKo: "바" },
      { value: "ring", label: "Ring", labelKo: "링" },
      { value: "stat", label: "Stat", labelKo: "스탯" },
    ],
    group: "appearance",
  },
  {
    key: "title",
    label: "Title",
    labelKo: "제목",
    type: "text",
    defaultValue: "This Month",
    group: "content",
  },
  {
    key: "spent",
    label: "Spent",
    labelKo: "지출액",
    type: "text",
    defaultValue: "820",
    group: "content",
  },
  {
    key: "budget",
    label: "Budget",
    labelKo: "예산액",
    type: "text",
    defaultValue: "1200",
    group: "content",
  },
  {
    key: "currency",
    label: "Currency",
    labelKo: "통화",
    type: "select",
    defaultValue: "USD",
    options: [
      { value: "USD", label: "USD ($)", labelKo: "달러 ($)" },
      { value: "KRW", label: "KRW (₩)", labelKo: "원 (₩)" },
      { value: "EUR", label: "EUR (€)", labelKo: "유로 (€)" },
      { value: "JPY", label: "JPY (¥)", labelKo: "엔 (¥)" },
      { value: "GBP", label: "GBP (£)", labelKo: "파운드 (£)" },
    ],
    group: "content",
  },
  {
    key: "period",
    label: "Pace Period",
    labelKo: "페이스 기준",
    type: "select",
    defaultValue: "month",
    options: [
      { value: "month", label: "This month", labelKo: "이번 달" },
      { value: "week", label: "This week", labelKo: "이번 주" },
      { value: "none", label: "No pace", labelKo: "표시 안 함" },
    ],
    group: "content",
  },
  localeControl,
  {
    key: "showPace",
    label: "Show Daily Pace",
    labelKo: "일일 페이스 표시",
    type: "toggle",
    defaultValue: true,
    group: "content",
  },
  {
    key: "showTitle",
    label: "Show Title",
    labelKo: "제목 표시",
    type: "toggle",
    defaultValue: true,
    group: "content",
  },
];

registerWidget({
  meta: {
    id: "budget",
    name: "Budget Tracker",
    description: "Track spending against a budget — remaining, percent used, and daily pace",
  },
  paramsSchema: budgetSchema,
  defaultParams: budgetDefaults,
  component: BudgetWidget,
  controls,
  nameKo: "예산 트래커",
  descriptionKo: "예산 대비 지출을 보여줘요 — 남은 금액, 사용률, 하루 쓸 수 있는 금액까지",
  category: "productivity",
  recommendedSize: { width: 360, height: 260 },
});
