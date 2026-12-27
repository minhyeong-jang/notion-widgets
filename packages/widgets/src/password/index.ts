import type { ControlDefinition } from "@nw/widget-core";
import { registerWidget, styleControl, colorThemeControl, localeControl } from "@nw/widget-core";
import { PasswordWidget } from "./widget";
import { passwordSchema, passwordDefaults } from "./schema";

export { PasswordWidget } from "./widget";

const controls: ControlDefinition[] = [
  styleControl,
  colorThemeControl,
  {
    key: "variant",
    label: "Variant",
    labelKo: "형태",
    type: "select",
    defaultValue: "strong",
    options: [
      { value: "strong", label: "Random", labelKo: "무작위" },
      { value: "memorable", label: "Memorable", labelKo: "기억하기 쉬운" },
    ],
    group: "appearance",
  },
  {
    key: "length",
    label: "Length",
    labelKo: "길이",
    type: "slider",
    defaultValue: 16,
    options: [
      { value: "8", label: "8" },
      { value: "32", label: "32" },
    ],
    group: "content",
  },
  {
    key: "upper",
    label: "Uppercase",
    labelKo: "대문자",
    type: "toggle",
    defaultValue: true,
    group: "content",
  },
  {
    key: "numbers",
    label: "Numbers",
    labelKo: "숫자",
    type: "toggle",
    defaultValue: true,
    group: "content",
  },
  {
    key: "symbols",
    label: "Symbols",
    labelKo: "기호",
    type: "toggle",
    defaultValue: true,
    group: "content",
  },
  localeControl,
];

registerWidget({
  meta: {
    id: "password",
    name: "Password Generator",
    description: "Generate strong random passwords or memorable passphrases, right in your page",
  },
  paramsSchema: passwordSchema,
  defaultParams: passwordDefaults,
  component: PasswordWidget,
  controls,
  nameKo: "비밀번호 생성기",
  descriptionKo: "강력한 무작위 비밀번호 또는 기억하기 쉬운 암호를 페이지 안에서 바로 생성",
  category: "utility",
  recommendedSize: { width: 380, height: 300 },
});
