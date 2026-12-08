import {norm,notNull,reindex,type GradeBreakdownItem,type GradeResult} from "./shared";
import {Gap,type GapProps,type CreateGapInput} from "./gap.vo";
import {Dropdown,type DropdownProps,type CreateDropdownInput} from "./dropdown.vo";
import {HintWord,type HintWordProps,type CreateHintWordInput} from "./hint-word.vo";
import {Highlight,type HighlightProps,type CreateHighlightInput} from "./highlight.vo";
import {QuestionOption,type QuestionOptionProps,type CreateQuestionOptionInput} from "./question-option.vo";
import {countClozeMarkers} from "./count-cloze-markers";
export interface AnswerBlueprintProps {gaps?:GapProps[];dropdowns?:DropdownProps[];hintWords?:HintWordProps[];highlights?:HighlightProps[];options?:QuestionOptionProps[];}
export interface CreateAnswerBlueprintInput {gaps?:CreateGapInput[];dropdowns?:CreateDropdownInput[];hintWords?:CreateHintWordInput[];highlights?:CreateHighlightInput[];options?:CreateQuestionOptionInput[];}
export class AnswerBlueprint {
 private constructor(readonly gaps:readonly Gap[],readonly dropdowns:readonly Dropdown[],readonly hintWords:readonly HintWord[],readonly highlights:readonly Highlight[],readonly options:readonly QuestionOption[]){}
 static create(input:CreateAnswerBlueprintInput):AnswerBlueprint{
  return new AnswerBlueprint(
   reindex((input.gaps??[]).map(x=>Gap.create(x)).filter(notNull)),
   reindex((input.dropdowns??[]).map(x=>Dropdown.create(x)).filter(notNull)),
   reindex((input.hintWords??[]).map(x=>HintWord.create(x)).filter(notNull)),
   reindex((input.highlights??[]).map(x=>Highlight.create(x)).filter(notNull)),
   (input.options??[]).map(x=>QuestionOption.create(x)).filter(notNull));
 }
 static reconstitute(props?:AnswerBlueprintProps):AnswerBlueprint{return new AnswerBlueprint(
  (props?.gaps??[]).map(x=>Gap.reconstitute(x)),(props?.dropdowns??[]).map(x=>Dropdown.reconstitute(x)),
  (props?.hintWords??[]).map(x=>HintWord.reconstitute(x)),(props?.highlights??[]).map(x=>Highlight.reconstitute(x)),
  (props?.options??[]).map(x=>QuestionOption.reconstitute(x)));}
 isEmpty(){return !this.gaps.length&&!this.dropdowns.length&&!this.hintWords.length&&!this.highlights.length&&!this.options.length;}
 assertMatchesText(html:string):void{if(!/<a\b[^>]*\bcloze\b/i.test(html))return;const c=countClozeMarkers(html);
  if(this.gaps.length!==c.gaps||this.dropdowns.length!==c.dropdowns||this.hintWords.length!==c.hints)throw new Error("Answer blueprint does not match cloze markers in question HTML");}
 grade(rawAnswer:unknown,points:number):GradeResult{
  let earned=0,max=0;const breakdown:GradeBreakdownItem[]=[];
  const obj=rawAnswer&&typeof rawAnswer==="object"&&!Array.isArray(rawAnswer)?rawAnswer as Record<string,unknown>:{};
  this.gaps.forEach((gap,i)=>{const value=obj[`gap_${i}`]??(Array.isArray(obj.gaps)?obj.gaps[i]:undefined)??(Array.isArray(rawAnswer)&&!this.dropdowns.length&&!this.hintWords.length?rawAnswer[i]:undefined)??(this.gaps.length===1&&!this.dropdowns.length&&!this.hintWords.length&&!this.options.length&&(typeof rawAnswer==="string"||typeof rawAnswer==="number")?rawAnswer:undefined);
   const r=gap.grade(value,points);earned+=r.earned;max+=r.max;breakdown.push({label:`Gap ${i+1}`,userAnswer:value??"",correctAnswer:gap.correctAnswers[0]??"",correct:r.correct});});
  this.dropdowns.forEach((item,i)=>{const value=obj[`dropdown_${i}`]??(Array.isArray(obj.dropdowns)?obj.dropdowns[i]:undefined)??(this.dropdowns.length===1&&!this.gaps.length&&!this.hintWords.length&&!this.options.length&&(typeof rawAnswer==="string"||typeof rawAnswer==="number")?rawAnswer:undefined);
   const r=item.grade(value,points);earned+=r.earned;max+=r.max;breakdown.push({label:`Dropdown ${i+1}`,userAnswer:value??"",correctAnswer:item.correctAnswer,correct:r.correct});});
  this.hintWords.forEach((item,i)=>{const value=obj[`hint_${i}`]??(Array.isArray(obj.hintWords)?obj.hintWords[i]:undefined);const r=item.grade(value,points);earned+=r.earned;max+=r.max;breakdown.push({label:`Hint ${i+1}`,userAnswer:value??"",correctAnswer:item.word,correct:r.correct});});
  if(this.highlights.length){const selected=Array.isArray(rawAnswer)?rawAnswer:Array.isArray(obj.highlights)?obj.highlights:[];this.highlights.forEach((item,i)=>{const r=item.grade(selected,points);earned+=r.earned;max+=r.max;breakdown.push({label:`Highlight ${i+1}`,userAnswer:r.correct?"(matched)":"",correctAnswer:item.correctAnswers[0]??"",correct:r.correct});});}
  if(this.options.length){
   const list=Array.isArray(rawAnswer)?rawAnswer:Array.isArray(obj.selectedOptions)?obj.selectedOptions:Array.isArray(obj.selected)?obj.selected:Array.isArray(obj.options)?obj.options:null;
   const multi=list!==null||this.options.filter(x=>x.isCorrect).length>1;
   if(multi){const selected=new Set<number>();for(const value of list??[]){if(typeof value==="number"&&Number.isInteger(value)&&value>=0&&value<this.options.length)selected.add(value);else{const idx=this.options.findIndex(x=>norm(x.text)===norm(value));if(idx>=0)selected.add(idx);}}
    const correct=this.options.map((x,i)=>x.isCorrect?i:-1).filter(i=>i>=0);const exact=correct.length>0&&selected.size===correct.length&&correct.every(i=>selected.has(i));
    max+=correct.length*points;if(exact)earned+=correct.length*points;
    this.options.forEach((x,i)=>breakdown.push({label:x.text,userAnswer:selected.has(i),correctAnswer:x.isCorrect,correct:selected.has(i)===x.isCorrect}));
   }else{const correct=this.options.find(x=>x.isCorrect);let value:unknown=rawAnswer;if(typeof value==="number")value=this.options[value]?.text??value;else value=obj.selectedOption??obj.selected??obj.answer??value;
    const ok=norm(value)===norm(correct?.text);max+=points;if(ok)earned+=points;breakdown.push({label:"Answer",userAnswer:value,correctAnswer:correct?.text??null,correct:ok});}
  }
  return {isCorrect:max>0&&earned===max,score:earned,maxScore:max,requiresManualGrading:false,breakdown};
 }
 toJSON():Required<AnswerBlueprintProps>{return {gaps:this.gaps.map(x=>x.toJSON()),dropdowns:this.dropdowns.map(x=>x.toJSON()),hintWords:this.hintWords.map(x=>x.toJSON()),highlights:this.highlights.map(x=>x.toJSON()),options:this.options.map(x=>x.toJSON())};}
}
