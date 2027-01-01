import type { ControlDefinition } from "@nw/widget-core";
import { registerWidget, styleControl, colorThemeControl, localeControl } from "@nw/widget-core";
import { FortuneCookieWidget } from "./widget";
import { fortuneCookieSchema, fortuneCookieDefaults } from "./schema";

export { FortuneCookieWidget } from "./widget";

const controls: ControlDefinition[] = [
  styleControl,
  colorThemeControl,
  localeControl,
  {
    key: "pick",
    label: "Behavior",
    labelKo: "동작",
    type: "select",
    defaultValue: "tap",
    options: [
      { value: "tap", label: "Tap to open", labelKo: "탭하여 열기" },
      { value: "daily", label: "Daily", labelKo: "오늘의 운세" },
      { value: "random", label: "Random", labelKo: "랜덤" },
    ],
    group: "content",
  },
  {
    key: "showLucky",
    label: "Show Lucky Numbers",
    labelKo: "행운의 숫자 표시",
    type: "toggle",
    defaultValue: "true",
    group: "content",
  },
];

registerWidget({
  meta: {
    id: "fortune-cookie",
    name: "Fortune Cookie",
    description: "Crack open a cookie for a little fortune and your lucky numbers",
  },
  paramsSchema: fortuneCookieSchema,
  defaultParams: fortuneCookieDefaults,
  component: FortuneCookieWidget,
  controls,
  nameKo: "포춘쿠키",
  descriptionKo: "쿠키를 깨서 오늘의 운세와 행운의 숫자를 확인하세요",
  category: "lifestyle",
  recommendedSize: { width: 420, height: 300 },
});
