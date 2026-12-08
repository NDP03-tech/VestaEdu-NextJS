const { JSDOM } = require("jsdom");
export interface ExtractedClozeBlueprint {
  gaps: Array<{ index: number; correctAnswers: string[]; position: number; length: number }>;
  dropdowns: Array<{ index: number; options: string[]; correctAnswer: string }>;
  hintWords: Array<{ index: number; word: string; hint: string }>;
}
/** Extracts answer-bearing cloze markers in DOM order, ignoring client-supplied arrays. */
export function extractClozeBlueprintFromHtml(html: string): ExtractedClozeBlueprint | null {
  if (!html || !/class\s*=\s*["'][^"']*\bcloze\b/i.test(html)) return null;
  const dom = new JSDOM(html);
  const document = dom.window.document;
  const result: ExtractedClozeBlueprint = { gaps: [], dropdowns: [], hintWords: [] };
  let position = 0;
  const elements: any[] = Array.from(
    document.querySelectorAll(".cloze") as any
  );

  for (const element of elements) {
    const text = (element.textContent ?? "").trim();
    const markerPosition = position++;
    if (element.closest(".hint-wrapper") || element.classList.contains("hint") || element.classList.contains("hint-word")) {
      const wrapper = element.closest(".hint-wrapper") ?? element.parentElement;
      const hint = wrapper?.querySelector(".hint-icon")?.getAttribute("data-hint")?.trim() ?? "";
      if (!text || !hint) throw new Error("Cloze hint marker must contain its answer and data-hint");
      result.hintWords.push({ index: result.hintWords.length, word: text, hint });
    } else if (element.classList.contains("dropdown")) {
      let options: unknown;
      try { options = JSON.parse(element.getAttribute("data-options") ?? "[]"); }
      catch { throw new Error("Invalid data-options JSON on cloze dropdown"); }
      const correctAnswer = element.getAttribute("data-answer")?.trim() ?? "";
      if (!Array.isArray(options) || !correctAnswer) throw new Error("Cloze dropdown must contain data-options and data-answer");
      result.dropdowns.push({ index: result.dropdowns.length, options: options.map(String), correctAnswer });
    } else {
      if (!text) throw new Error("Cloze gap marker is empty; cannot derive its answer from HTML");
      result.gaps.push({ index: result.gaps.length, correctAnswers: [text], position: markerPosition, length: text.length });
    }
  }
  dom.window.close();
  return result;
}
