import { extractClozeBlueprintFromHtml } from "../extract-cloze-blueprint";
import { QuestionEntity } from "../../entities/question.entity";
describe("extractClozeBlueprintFromHtml",()=>{
 it("derives gap order and answers from HTML rather than client arrays",()=>{
  const result=extractClozeBlueprintFromHtml('<p><a class="cloze">first</a> and <a class="cloze">second</a></p>');
  expect(result?.gaps.map(x=>x.correctAnswers[0])).toEqual(["first","second"]);
  expect(result?.gaps.map(x=>x.index)).toEqual([0,1]);
 });
 it("extracts dropdown answer and choices from marker attributes",()=>{
  const result=extractClozeBlueprintFromHtml('<a class="cloze dropdown" data-options="[&quot;red&quot;,&quot;blue&quot;]" data-answer="blue">blue</a>');
  expect(result?.dropdowns[0]).toMatchObject({index:0,options:["red","blue"],correctAnswer:"blue"});
 });
 it("overrides client-supplied gap arrays with HTML-derived answers",()=>{
  const question=QuestionEntity.create({
   quizId:1,questionType:"blank-boxes",
   questionText:'<p><a class="cloze">first</a> then <a class="cloze">second</a></p>',
   gaps:[{correctAnswers:["spoofed"]},{correctAnswers:["wrong"]}],
  });
  expect(question.gaps.map(gap=>gap.correctAnswers)).toEqual([["first"],["second"]]);
 });

});
