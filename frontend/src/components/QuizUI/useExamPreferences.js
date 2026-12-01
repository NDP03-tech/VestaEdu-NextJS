import { useCallback, useState } from "react";

const KEY = "vesta-exam-prefs";
const THEMES = ["light", "dark", "contrast-yellow-on-black"];
const SIZES = ["sm", "md", "lg", "xl"];
const DEFAULTS = { theme: "light", textSize: "md" };

const read = () => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) || "{}");
    return {
      theme: THEMES.includes(parsed.theme) ? parsed.theme : DEFAULTS.theme,
      textSize: SIZES.includes(parsed.textSize) ? parsed.textSize : DEFAULTS.textSize,
    };
  } catch {
    return DEFAULTS;
  }
};

/** Theme + cỡ chữ của khu làm bài; lưu localStorage (có try/catch). */
export default function useExamPreferences() {
  const [prefs, setPrefs] = useState(read);
  const update = useCallback((patch) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* private mode / bị chặn: bỏ qua */
      }
      return next;
    });
  }, []);
  return { ...prefs, setTheme: (theme) => update({ theme }), setTextSize: (textSize) => update({ textSize }) };
}

export const EXAM_THEMES = [
  ["light", "Sáng"],
  ["dark", "Tối"],
  ["contrast-yellow-on-black", "Tương phản"],
];
export const EXAM_TEXT_SIZES = [
  ["sm", "A-"],
  ["md", "A"],
  ["lg", "A+"],
  ["xl", "A++"],
];
