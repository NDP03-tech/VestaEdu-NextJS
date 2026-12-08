import { norm } from "../shared";
describe("answer normalization",()=>{
 it("normalizes curly quotes, dash variants, punctuation and whitespace",()=>{
  expect(norm("  “Hello—world!”  ")).toBe('"hello-world"');
 });
 it("normalizes Unicode composition but preserves Vietnamese diacritics",()=>{
  expect(norm("Tiếng Việt")).toBe(norm("Tiếng Việt"));
  expect(norm("ban")).not.toBe(norm("bạn"));
 });
});
