import React from "react";
import ClozeTextRenderer from "./ClozeTextRenderer";

export const QuestionCard = ({
  question,
  clozeAnswers,
  onClozeChange,
  editable = true,
  showCorrectAnswer = false,
  answerStatus = {},
  correctAnswer = null,
  frozenAnswer = {},
  questionType = "multiple-choice",
  children,
  className = "",
}) => {
  return (
    <div className={className} style={{ display: "grid", gap: "var(--space-4)", color: "var(--text-primary)" }}>
      {/* Question Prompt / Header */}
      {question?.question_text && (
        <div className="ielts-instructions">
          <ClozeTextRenderer
            questionText={question.question_text}
            questionType={question.question_type || questionType}
            answers={clozeAnswers}
            onAnswerChange={onClozeChange}
            question={question}
            editable={editable}
            showCorrectAnswer={showCorrectAnswer}
            answerStatus={answerStatus}
            correctAnswer={correctAnswer}
            frozenAnswers={
              frozenAnswer && typeof frozenAnswer === "object" ? frozenAnswer : {}
            }
            fontSize={16}
          />
        </div>
      )}

      {/* Answer Options / Content area */}
      <div style={{ display: "grid", gap: "var(--space-3)" }}>{children}</div>
    </div>
  );
};

