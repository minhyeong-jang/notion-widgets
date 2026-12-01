import type { ControlDefinition } from "@nw/widget-core";
import {
  registerWidget,
  styleControl,
  colorThemeControl,
  localeControl,
} from "@nw/widget-core";
import { FibonacciClockWidget } from "./widget";
import { fibonacciClockSchema, fibonacciClockDefaults } from "./schema";

export { FibonacciClockWidget } from "./widget";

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
      { value: "spiral", label: "Spiral", labelKo: "나선" },
      { value: "bare", label: "Bare", labelKo: "심플" },
    ],
    group: "appearance",
  },
  localeControl,
];

registerWidget({
  meta: {
    id: "fibonacci-clock",
    name: "Fibonacci Clock",
    description: "Tell the time by adding up colored Fibonacci squares",
  },
  paramsSchema: fibonacciClockSchema,
  defaultParams: fibonacciClockDefaults,
  component: FibonacciClockWidget,
  controls,
  nameKo: "피보나치 시계",
  descriptionKo: "색칠된 피보나치 사각형을 더해 시간을 읽는 디자이너 시계",
  category: "time",
  recommendedSize: { width: 340, height: 280 },
});
