import type { ControlDefinition } from "@nw/widget-core";
import { registerWidget, styleControl, colorThemeControl, localeControl } from "@nw/widget-core";
import { GratitudeWidget } from "./widget";
import { gratitudeSchema, gratitudeDefaults } from "./schema";

export { GratitudeWidget } from "./widget";

const controls: ControlDefinition[] = [
  styleControl,
  colorThemeControl,
  {
    key: "variant",
    label: "Variant",
    labelKo: "형태",
    type: "select",
    defaultValue: "list",
    options: [
      { value: "list", label: "List", labelKo: "리스트" },
      { value: "jar", label: "Jar", labelKo: "항아리" },
      { value: "card", label: "Card", labelKo: "카드" },
    ],
    group: "appearance",
  },
  {
    key: "prompt",
    label: "Prompt",
    labelKo: "문구",
    type: "text",
    defaultValue: "",
    group: "content",
  },
  localeControl,
  {
    key: "period",
    label: "Reset",
    labelKo: "초기화 주기",
    type: "select",
    defaultValue: "daily",
    options: [
      { value: "daily", label: "Daily", labelKo: "매일" },
      { value: "weekly", label: "Weekly", labelKo: "매주" },
      { value: "persist", label: "Never", labelKo: "안 함" },
    ],
    group: "content",
  },
  {
    key: "showInput",
    label: "Show Input",
    labelKo: "입력창 표시",
    type: "toggle",
    defaultValue: "true",
    group: "content",
  },
  {
    key: "saveKey",
    label: "Save Slot",
    labelKo: "저장 슬롯",
    type: "text",
    defaultValue: "default",
    group: "advanced",
  },
];

registerWidget({
  meta: {
    id: "gratitude",
    name: "Gratitude Journal",
    description: "Jot down what you're grateful for — saved on your device, resets each day",
  },
  paramsSchema: gratitudeSchema,
  defaultParams: gratitudeDefaults,
  component: GratitudeWidget,
  controls,
  nameKo: "감사 일기",
  descriptionKo: "오늘 감사한 일을 적어 모으는 위젯 — 기기에 자동 저장, 매일/매주 자동 초기화",
  category: "lifestyle",
  recommendedSize: { width: 320, height: 360 },
});
