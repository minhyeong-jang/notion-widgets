import type { ControlDefinition } from "@nw/widget-core";
import { registerWidget, styleControl, colorThemeControl, localeControl } from "@nw/widget-core";
import { PixelArtWidget } from "./widget";
import { pixelArtSchema, pixelArtDefaults } from "./schema";

export { PixelArtWidget } from "./widget";

const controls: ControlDefinition[] = [
  styleControl,
  colorThemeControl,
  {
    key: "variant",
    label: "Cell Shape",
    labelKo: "셀 모양",
    type: "select",
    defaultValue: "square",
    options: [
      { value: "square", label: "Square", labelKo: "사각형" },
      { value: "dot", label: "Dot", labelKo: "원형" },
    ],
    group: "appearance",
  },
  {
    key: "size",
    label: "Grid Size",
    labelKo: "그리드 크기",
    type: "select",
    defaultValue: "12",
    options: [
      { value: "8", label: "8 × 8", labelKo: "8 × 8" },
      { value: "12", label: "12 × 12", labelKo: "12 × 12" },
      { value: "16", label: "16 × 16", labelKo: "16 × 16" },
    ],
    group: "appearance",
  },
  {
    key: "pattern",
    label: "Start Pattern",
    labelKo: "시작 패턴",
    type: "select",
    defaultValue: "heart",
    options: [
      { value: "heart", label: "Heart", labelKo: "하트" },
      { value: "diamond", label: "Diamond", labelKo: "다이아몬드" },
      { value: "frame", label: "Frame", labelKo: "프레임" },
      { value: "checker", label: "Checker", labelKo: "체커" },
      { value: "blank", label: "Blank", labelKo: "빈 캔버스" },
    ],
    group: "content",
  },
  {
    key: "paint",
    label: "Paint Mode",
    labelKo: "채색 방식",
    type: "select",
    defaultValue: "levels",
    options: [
      { value: "levels", label: "Shades", labelKo: "농도" },
      { value: "toggle", label: "On / Off", labelKo: "켜기/끄기" },
    ],
    group: "content",
  },
  {
    key: "label",
    label: "Label",
    labelKo: "라벨",
    type: "text",
    defaultValue: "My Canvas",
    group: "content",
  },
  localeControl,
  {
    key: "showLabel",
    label: "Show Label",
    labelKo: "라벨 표시",
    type: "toggle",
    defaultValue: "true",
    group: "content",
  },
];

registerWidget({
  meta: {
    id: "pixel-art",
    name: "Pixel Canvas",
    description: "A tiny pixel-art canvas — tap to paint, saved on your device",
  },
  paramsSchema: pixelArtSchema,
  defaultParams: pixelArtDefaults,
  component: PixelArtWidget,
  controls,
  nameKo: "픽셀 캔버스",
  descriptionKo: "작은 픽셀 아트 캔버스 — 탭해서 그리고 기기에 자동 저장",
  category: "lifestyle",
  recommendedSize: { width: 340, height: 380 },
});
