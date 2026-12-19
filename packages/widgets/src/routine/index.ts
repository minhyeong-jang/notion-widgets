import type { ControlDefinition } from "@nw/widget-core";
import { registerWidget, styleControl, colorThemeControl, localeControl } from "@nw/widget-core";
import { RoutineWidget } from "./widget";
import { routineSchema, routineDefaults } from "./schema";

export { RoutineWidget } from "./widget";

const controls: ControlDefinition[] = [
  styleControl,
  colorThemeControl,
  {
    key: "variant",
    label: "Variant",
    labelKo: "형태",
    type: "select",
    defaultValue: "timeline",
    options: [
      { value: "timeline", label: "Timeline", labelKo: "타임라인" },
      { value: "list", label: "List", labelKo: "리스트" },
      { value: "cards", label: "Cards", labelKo: "카드" },
    ],
    group: "appearance",
  },
  {
    key: "title",
    label: "Title",
    labelKo: "제목",
    type: "text",
    defaultValue: "Daily Routine",
    group: "content",
  },
  {
    key: "events",
    label: "Events (HH:MM Label, separate with |)",
    labelKo: "일정 (HH:MM 내용, | 로 구분)",
    type: "text",
    defaultValue:
      "07:00 Wake up & stretch|08:00 Morning workout|09:30 Deep work|12:30 Lunch break|14:00 Meetings|17:00 Review & plan|19:00 Dinner|22:30 Wind down",
    group: "content",
  },
  localeControl,
  {
    key: "hour12",
    label: "12-hour clock",
    labelKo: "12시간제",
    type: "toggle",
    defaultValue: "false",
    group: "content",
  },
  {
    key: "showNow",
    label: "Current-time marker",
    labelKo: "현재 시각 표시",
    type: "toggle",
    defaultValue: "true",
    group: "content",
  },
];

registerWidget({
  meta: {
    id: "routine",
    name: "Daily Routine",
    description: "A time-stamped daily schedule with a live now marker highlighting what's happening",
  },
  paramsSchema: routineSchema,
  defaultParams: routineDefaults,
  component: RoutineWidget,
  controls,
  nameKo: "하루 루틴",
  descriptionKo: "시간대별 하루 일정 타임라인 — 현재 진행 중인 일정을 실시간으로 강조",
  category: "productivity",
  recommendedSize: { width: 320, height: 380 },
});
