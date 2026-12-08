import type { QuestionEntity } from "../../../domain/entities/question.entity";
const { JSDOM } = require("jsdom");
function sanitizeQuestionText(html:string):string {
  const dom = new JSDOM(html);
  const document = dom.window.document;
  document.querySelectorAll(".cloze").forEach((element:any) => {
    element.textContent = "";
    for (const attr of Array.from(element.attributes) as any[]) {
      if (/^data-(?:correct-)?answers?$/i.test(attr.name)) element.removeAttribute(attr.name);
    }
  });
  document.querySelectorAll("[data-correct-answer],[data-correct-answers]").forEach((element:any) => {
    element.removeAttribute("data-correct-answer");
    element.removeAttribute("data-correct-answers");
  });
  const safe = document.body.innerHTML;
  dom.window.close();
  return safe;
}
export function toStudentQuestionDto(question:QuestionEntity) {
  const data=question.toJSON(); const questionText=sanitizeQuestionText(data.questionText);
  return {
    id:data.id, quizId:data.quizId, quiz_id:data.quizId, order:data.order,
    questionType:data.questionType, question_type:data.questionType,
    questionText, question_text:questionText, readingContent:data.readingContent,
    reading_content:data.readingContent, points:data.points,
    gaps:data.gaps.map(({index,position,length})=>({index,position,length})),
    dropdowns:data.dropdowns.map(({index,options})=>({index,options})),
    hintWords:data.hintWords.map(({index,hint})=>({index,hint})),
    highlights:data.highlights.map(({index})=>({index})),
    options:data.options.map(({text})=>({text})), studentSafe:true,
  };
}
export function toTeacherQuestionDto(question:QuestionEntity) {
  const data=question.toJSON();
  return {...data,quiz_id:data.quizId,question_type:data.questionType,question_text:data.questionText,
    reading_content:data.readingContent,
    gaps:data.gaps.map(gap=>({...gap,correct_answers:gap.correctAnswers})),
    dropdowns:data.dropdowns.map(item=>({...item,correct_answer:item.correctAnswer})),
    options:data.options.map(item=>({...item,is_correct:item.isCorrect}))};
}
