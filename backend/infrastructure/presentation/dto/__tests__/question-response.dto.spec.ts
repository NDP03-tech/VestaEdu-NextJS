import { QuestionEntity } from "../../../../domain/entities/question.entity";
import { toStudentQuestionDto } from "../question-response.dto";
describe("toStudentQuestionDto",()=>{
 it("keeps the cloze marker but removes answer text and answer attributes",()=>{
  const question=QuestionEntity.create({quizId:1,questionType:"blank-boxes",questionText:'<p>I like <a class="cloze" data-answer="hidden">beautiful</a>.</p>',points:1});
  const response=toStudentQuestionDto(question);
  expect(response.questionText).toContain('class="cloze"');
  expect(response.questionText).not.toContain("beautiful");
  expect(response.questionText).not.toContain("hidden");
 });
});
