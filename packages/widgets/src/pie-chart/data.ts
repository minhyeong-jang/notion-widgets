export interface Slice {
  label: string;
  value: number;
}

interface Sample {
  title: string;
  data: string;
}

const SAMPLES: Record<string, Sample> = {
  en: { title: "My Day", data: "Work~8,Sleep~7,Leisure~4,Chores~2,Commute~1,Meals~2" },
  ko: { title: "하루 시간", data: "업무~8,수면~7,여가~4,집안일~2,이동~1,식사~2" },
  ja: { title: "一日の時間", data: "仕事~8,睡眠~7,余暇~4,家事~2,移動~1,食事~2" },
  zh: { title: "我的一天", data: "工作~8,睡眠~7,休闲~4,家务~2,通勤~1,用餐~2" },
  de: { title: "Mein Tag", data: "Arbeit~8,Schlaf~7,Freizeit~4,Haushalt~2,Pendeln~1,Essen~2" },
  fr: { title: "Ma journée", data: "Travail~8,Sommeil~7,Loisir~4,Ménage~2,Trajet~1,Repas~2" },
  es: { title: "Mi día", data: "Trabajo~8,Sueño~7,Ocio~4,Tareas~2,Viaje~1,Comidas~2" },
};

export function getSample(locale: string): Sample {
  const lang = locale.slice(0, 2);
  return SAMPLES[lang] ?? SAMPLES.en;
}

/** Parse `label~value,label~value` into slices (positive values only, max 8). */
export function parseSlices(raw: string, fallback: string): Slice[] {
  const src = raw.trim() ? raw : fallback;
  return src
    .split(",")
    .map((chunk) => {
      const sep = chunk.indexOf("~");
      if (sep === -1) return null;
      const label = chunk.slice(0, sep).trim();
      const value = Number(chunk.slice(sep + 1).trim());
      if (!label || !Number.isFinite(value) || value <= 0) return null;
      return { label, value };
    })
    .filter((s): s is Slice => s !== null)
    .slice(0, 8);
}
