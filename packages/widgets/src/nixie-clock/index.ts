import type { ControlDefinition } from "@nw/widget-core";
import { registerWidget, styleControl, colorThemeControl, localeControl } from "@nw/widget-core";
import { NixieClockWidget } from "./widget";
import { nixieClockSchema, nixieClockDefaults } from "./schema";

export { NixieClockWidget } from "./widget";

const controls: ControlDefinition[] = [
  styleControl,
  colorThemeControl,
  {
    key: "variant",
    label: "Variant",
    labelKo: "형태",
    type: "select",
    defaultValue: "tube",
    options: [
      { value: "tube", label: "Glass tube", labelKo: "글래스 튜브" },
      { value: "flat", label: "Bare numerals", labelKo: "숫자만" },
    ],
    group: "appearance",
  },
  {
    key: "hour12",
    label: "12-hour clock",
    labelKo: "12시간제",
    type: "toggle",
    defaultValue: false,
    group: "content",
  },
  {
    key: "showSeconds",
    label: "Show seconds",
    labelKo: "초 표시",
    type: "toggle",
    defaultValue: true,
    group: "content",
  },
  {
    key: "showGhost",
    label: "Ghost cathodes",
    labelKo: "고스트 숫자",
    type: "toggle",
    defaultValue: true,
    group: "content",
  },
  {
    key: "showDate",
    label: "Show date",
    labelKo: "날짜 표시",
    type: "toggle",
    defaultValue: false,
    group: "content",
  },
  localeControl,
];

registerWidget({
  meta: {
    id: "nixie-clock",
    name: "Nixie Clock",
    description: "Retro nixie-tube clock with a warm cathode glow",
  },
  paramsSchema: nixieClockSchema,
  defaultParams: nixieClockDefaults,
  component: NixieClockWidget,
  controls,
  nameKo: "닉시관 시계",
  descriptionKo: "따뜻한 음극 빛이 감도는 레트로 닉시관 시계",
  category: "time",
  recommendedSize: { width: 420, height: 180 },
});
