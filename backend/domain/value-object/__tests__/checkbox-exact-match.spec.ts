import { AnswerBlueprint } from "../answer-blueprint.vo";
describe("checkbox exact-match grading",()=>{
 const blueprint=()=>AnswerBlueprint.create({options:[
  {text:"A",isCorrect:true},{text:"B",isCorrect:false},{text:"C",isCorrect:true},
 ]});
 it("awards full points only when every correct option and no incorrect option is selected",()=>{
  expect(blueprint().grade([0,2],1)).toMatchObject({score:1,maxScore:1,isCorrect:true});
  expect(blueprint().grade([0,1,2],1)).toMatchObject({score:0,maxScore:1,isCorrect:false});
  expect(blueprint().grade([0],1)).toMatchObject({score:0,maxScore:1,isCorrect:false});
  expect(blueprint().grade([],1)).toMatchObject({score:0,maxScore:1,isCorrect:false});
 });
});
