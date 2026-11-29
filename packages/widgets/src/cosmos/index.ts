import type { ControlDefinition } from "@nw/widget-core";
import { registerWidget, styleControl, colorThemeControl, localeControl } from "@nw/widget-core";
import { CosmosWidget } from "./widget";
import { cosmosSchema, cosmosDefaults } from "./schema";

export { CosmosWidget } from "./widget";

const controls: ControlDefinition[] = [
  styleControl,
  colorThemeControl,
  {
    key: "variant",
    label: "Scene",
    labelKo: "장면",
    type: "select",
    defaultValue: "moon",
    options: [
      { value: "moon", label: "Crescent Moon", labelKo: "초승달" },
      { value: "orbit", label: "Orbit", labelKo: "궤도" },
      { value: "meteor", label: "Shooting Stars", labelKo: "별똥별" },
    ],
    group: "appearance",
  },
  {
    key: "caption",
    label: "Caption",
    labelKo: "문구",
    type: "text",
    defaultValue: "",
    group: "content",
  },
  {
    key: "showCaption",
    label: "Show Caption",
    labelKo: "문구 표시",
    type: "toggle",
    defaultValue: true,
    group: "content",
  },
  localeControl,
];

registerWidget({
  meta: {
    id: "cosmos",
    name: "Night Sky",
    description: "Ambient starry night scene with moon, orbits, and shooting stars",
  },
  paramsSchema: cosmosSchema,
  defaultParams: cosmosDefaults,
  component: CosmosWidget,
  controls,
  nameKo: "밤하늘",
  descriptionKo: "초승달, 궤도, 별똥별이 있는 잔잔한 밤하늘 장면",
  category: "lifestyle",
  recommendedSize: { width: 360, height: 280 },
});
