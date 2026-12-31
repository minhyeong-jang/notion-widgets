import type { ControlDefinition } from "@nw/widget-core";
import { registerWidget, styleControl, colorThemeControl, localeControl } from "@nw/widget-core";
import { SocialBatteryWidget } from "./widget";
import { socialBatterySchema, socialBatteryDefaults } from "./schema";

export { SocialBatteryWidget } from "./widget";

const controls: ControlDefinition[] = [
  styleControl,
  colorThemeControl,
  {
    key: "variant",
    label: "Variant",
    labelKo: "형태",
    type: "select",
    defaultValue: "horizontal",
    options: [
      { value: "horizontal", label: "Horizontal", labelKo: "가로" },
      { value: "vertical", label: "Vertical", labelKo: "세로" },
      { value: "cells", label: "Cells", labelKo: "셀" },
    ],
    group: "appearance",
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
    key: "level",
    label: "Level (%)",
    labelKo: "충전량 (%)",
    type: "slider",
    defaultValue: "70",
    group: "content",
  },
  {
    key: "period",
    label: "Reset",
    labelKo: "초기화 주기",
    type: "select",
    defaultValue: "persist",
    options: [
      { value: "persist", label: "Keep", labelKo: "유지" },
      { value: "daily", label: "Daily", labelKo: "매일" },
    ],
    group: "content",
  },
  localeControl,
];

registerWidget({
  meta: {
    id: "social-battery",
    name: "Social Battery",
    description: "Show how much social energy you have left — a tappable battery gauge",
  },
  paramsSchema: socialBatterySchema,
  defaultParams: socialBatteryDefaults,
  component: SocialBatteryWidget,
  controls,
  nameKo: "소셜 배터리",
  descriptionKo: "남은 사회적 에너지를 배터리로 표시 — 탭으로 충전·방전하는 게이지",
  category: "lifestyle",
  recommendedSize: { width: 340, height: 300 },
});
