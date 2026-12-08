const QUOTES: Record<string,string> = { "‘":"'","’":"'","‚":"'","‛":"'","“":'"',"”":'"',"„":'"',"‟":'"' };
const DASHES: Record<string,string> = { "‐":"-","‑":"-","‒":"-","–":"-","—":"-","―":"-","−":"-" };
/** Normalize punctuation/spacing and Unicode consistently while preserving Vietnamese diacritics. */
export function norm(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.normalize("NFC")
    .replace(/[‘’‚‛“”„‟]/g, (c) => QUOTES[c] ?? c)
    .replace(/[‐‑‒–—―−]/g, (c) => DASHES[c] ?? c)
    .replace(/\s+/gu, " ").trim().toLocaleLowerCase()
    // Remove terminal punctuation even when it appears just inside a closing quote.
    .replace(/([.!?。！？,:;]+)(?=["\u0027]+$)/u, "")
    .replace(/[.!?。！？,:;]+$/u, "").trim();
}
export interface GradeBreakdownItem { label:string; userAnswer:unknown; correctAnswer:unknown; correct:boolean|null; }
export interface GradeResult { isCorrect:boolean|null; score:number; maxScore:number; requiresManualGrading:boolean; breakdown:GradeBreakdownItem[]; }
export interface Reindexable<T> { withIndex(index:number):T; }
export function reindex<T extends Reindexable<T>>(items:T[]):T[] { return items.map((item,index)=>item.withIndex(index)); }
export function notNull<T>(value:T|null):value is T { return value!==null; }
