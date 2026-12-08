import { QuestionEntity } from "./question.entity";
export interface QuizAnswer { questionId:number; answer:unknown; isCorrect:boolean|null; score:number; requiresManualGrading:boolean; graderFeedback?:string|null; }
export interface RawAnswerInput { questionId:number; answer:unknown; }
interface UserQuizResultProps {
 id:number; userId:number; quizId:number; attemptNumber:number; quizVersion:number|null; deadline:Date|null;
 submittedLate?:boolean; state:Record<string,unknown>; answers:QuizAnswer[]; score:number; passed:boolean;
 needsManualGrading:boolean; startedAt:Date; submittedAt:Date|null; createdAt:Date; updatedAt:Date;
}
interface CreateUserQuizResultProps { userId:number; quizId:number; attemptNumber:number; quizVersion?:number|null; deadline?:Date|null; state?:Record<string,unknown>; }
export class UserQuizResultEntity {
 private constructor(private props:UserQuizResultProps) {}
 static create(input:CreateUserQuizResultProps):UserQuizResultEntity {
  const now=new Date(); if(input.attemptNumber<1) throw new Error("attemptNumber must be >= 1");
  return new UserQuizResultEntity({id:0,userId:Number(input.userId),quizId:input.quizId,attemptNumber:input.attemptNumber,
   quizVersion:input.quizVersion??null,deadline:input.deadline??null,submittedLate:false,state:input.state??{},
   answers:[],score:0,passed:false,needsManualGrading:false,startedAt:now,submittedAt:null,createdAt:now,updatedAt:now});
 }
 static reconstitute(props:UserQuizResultProps):UserQuizResultEntity { return new UserQuizResultEntity({...props}); }
 get id(){return this.props.id;} get userId(){return this.props.userId;} get quizId(){return this.props.quizId;}
 get attemptNumber(){return this.props.attemptNumber;} get quizVersion(){return this.props.quizVersion;} get deadline(){return this.props.deadline;}
 get submittedLate():boolean{return this.props.submittedLate??false;} get state(){return {...this.props.state};}
 get answers(){return [...this.props.answers];} get score(){return this.props.score;} get passed(){return this.props.passed;}
 get needsManualGrading(){return this.props.needsManualGrading;} get startedAt(){return this.props.startedAt;}
 get submittedAt(){return this.props.submittedAt;} get createdAt(){return this.props.createdAt;} get updatedAt(){return this.props.updatedAt;}
 isSubmitted(){return this.props.submittedAt!==null;} private touch(){this.props.updatedAt=new Date();}
 tempSave(rawAnswers:RawAnswerInput[],state?:Record<string,unknown>):void {
  if(this.isSubmitted()) throw new Error("Cannot modify a submitted attempt");
  this.props.answers=rawAnswers.map(a=>({questionId:a.questionId,answer:a.answer,isCorrect:null,score:0,requiresManualGrading:false,graderFeedback:null}));
  if(state!==undefined)this.props.state={...state}; this.touch();
 }
 submit(questions:QuestionEntity[],rawAnswers:RawAnswerInput[],passingScore:number,submittedLate=false):void {
  if(this.isSubmitted())throw new Error("This attempt has already been submitted");
  const answerById=new Map<number,unknown>();
  for(const item of rawAnswers) if(!answerById.has(item.questionId)) answerById.set(item.questionId,item.answer);
  let earned=0,possible=0,needsManual=false;
  // Iterate the authoritative quiz question list: omitted answers still get a zero and count in the denominator.
  const graded:QuizAnswer[]=questions.map(question=>{
   const answer=answerById.get(question.id); const grade=question.grade(answer);
   if(grade.requiresManualGrading) needsManual=true;
   else {earned+=grade.score;possible+=grade.maxScore;}
   return {questionId:question.id,answer:answer??null,isCorrect:grade.isCorrect,score:grade.score,requiresManualGrading:grade.requiresManualGrading,graderFeedback:null};
  });
  const finalScore=possible===0?0:Math.round(earned/possible*100);
  this.props.answers=graded;this.props.score=finalScore;this.props.passed=finalScore>=passingScore;
  this.props.needsManualGrading=needsManual;this.props.submittedLate=submittedLate;this.props.submittedAt=new Date();this.touch();
 }
 applyManualGrade(questionId:number,score:number,maxScore:number,passingScore:number,questions:QuestionEntity[],feedback?:string):void {
  if(!this.isSubmitted())throw new Error("Cannot grade an attempt before it is submitted");
  const answer=this.props.answers.find(a=>a.questionId===questionId);if(!answer)throw new Error(`Answer for question ${questionId} not found`);
  if(!answer.requiresManualGrading)throw new Error("This question does not require manual grading");
  if(!Number.isFinite(score)||!Number.isFinite(maxScore)||maxScore<0||score<0||score>maxScore)throw new Error("Manual grade must be between zero and the maximum score");
  answer.score=score;answer.isCorrect=score>=maxScore;if(feedback!==undefined)answer.graderFeedback=feedback.trim()||null;
  let earned=0,possible=0;
  for(const question of questions){const item=this.props.answers.find(a=>a.questionId===question.id);
   if(!item){if(!question.requiresManualGrading)possible+=question.grade(undefined).maxScore;continue;}
   if(item.requiresManualGrading){possible+=question.points;if(item.isCorrect!==null)earned+=item.score;}
   else {const grade=question.grade(item.answer);if(!grade.requiresManualGrading){earned+=grade.score;possible+=grade.maxScore;}}
  }
  const finalScore=possible===0?0:Math.round(earned/possible*100);this.props.score=finalScore;this.props.passed=finalScore>=passingScore;
  this.props.needsManualGrading=this.props.answers.some(a=>a.requiresManualGrading&&a.isCorrect===null);this.touch();
 }
 toJSON():UserQuizResultProps{return {...this.props,submittedLate:this.submittedLate};}
}
