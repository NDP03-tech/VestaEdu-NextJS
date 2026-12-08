import { QuestionEntity } from "../question.entity";
import { UserQuizResultEntity } from "../user-quiz-result.entity";
const now=new Date();
function question(id:number,points:number,correct:string){return QuestionEntity.reconstitute({
 id,quizId:8,questionType:"multiple-choice",questionText:`Q${id}`,points,correctAnswer:correct,
 createdAt:now,updatedAt:now,
});}
describe("UserQuizResultEntity.submit",()=>{
 it("counts unanswered quiz questions in the denominator and records zero for them",()=>{
  const first=question(1,2,"yes"); const second=question(2,3,"yes");
  const result=UserQuizResultEntity.create({userId:1,quizId:8,attemptNumber:1});
  result.submit([first,second],[{questionId:1,answer:"yes"}],0);
  expect(result.score).toBe(40);
  expect(result.answers).toHaveLength(2);
  expect(result.answers[1]).toMatchObject({questionId:2,answer:null,score:0,isCorrect:false});
 });
});
