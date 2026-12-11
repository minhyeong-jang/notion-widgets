import type { ControlDefinition } from "@nw/widget-core";
import { registerWidget, styleControl, colorThemeControl, localeControl } from "@nw/widget-core";
import { QuickLinksWidget } from "./widget";
import { quickLinksSchema, quickLinksDefaults } from "./schema";

export { QuickLinksWidget } from "./widget";

const controls: ControlDefinition[] = [
  styleControl,
  colorThemeControl,
  {
    key: "variant",
    label: "Layout",
    labelKo: "레이아웃",
    type: "select",
    defaultValue: "grid",
    options: [
      { value: "grid", label: "Grid", labelKo: "그리드" },
      { value: "list", label: "List", labelKo: "리스트" },
      { value: "pills", label: "Pills", labelKo: "알약" },
    ],
    group: "appearance",
  },
  {
    key: "columns",
    label: "Grid Columns",
    labelKo: "그리드 열",
    type: "select",
    defaultValue: "3",
    options: [
      { value: "2", label: "2" },
      { value: "3", label: "3" },
    ],
    group: "appearance",
  },
  {
    key: "title",
    label: "Title",
    labelKo: "제목",
    type: "text",
    defaultValue: "",
    group: "content",
  },
  {
    key: "items",
    label: "Links (label|url;label|url)",
    labelKo: "링크 (이름|주소;이름|주소)",
    type: "text",
    defaultValue: quickLinksDefaults.items,
    group: "content",
  },
  localeControl,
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
    id: "quick-links",
    name: "Quick Links",
    description: "A tidy grid of shortcut links for your dashboard",
  },
  paramsSchema: quickLinksSchema,
  defaultParams: quickLinksDefaults,
  component: QuickLinksWidget,
  controls,
  nameKo: "바로가기 모음",
  descriptionKo: "대시보드용 바로가기 링크를 깔끔한 그리드로",
  category: "utility",
  recommendedSize: { width: 420, height: 260 },
});
