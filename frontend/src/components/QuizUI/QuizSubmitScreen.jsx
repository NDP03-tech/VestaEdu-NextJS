import React from "react";
import { useExamPreferences } from "./ExamChrome";
import "../../styles/ielts-tokens.css";
import "../../styles/ielts-utilities.css";
import "../../styles/exam-shell.css";

const displayAnswer = (value) => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "string" || typeof value === "number") return value;
  return JSON.stringify(value);
};

const QuizSubmitScreen = ({ score, message, reviewAnswers = [], children }) => {
  const prefs = useExamPreferences();
  return (
    <div
      className="ielts-exam ielts-center"
      data-theme={prefs.theme === "light" ? undefined : prefs.theme}
      data-textsize={prefs.textSize}
    >
      <div className="ielts-intro" style={{ maxWidth: "38rem", textAlign: "center" }}>
        <div className="ielts-intro__head">
          <div className="ielts-intro__icon" aria-hidden="true" style={{ background: "var(--result-correct-bg)", color: "var(--result-correct-text)" }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <polyline strokeLinecap="round" strokeLinejoin="round" points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2 className="ielts-intro__title">Nộp bài thành công!</h2>
          <p className="ielts-intro__sub">Bạn đã hoàn thành bài kiểm tra</p>
        </div>

        <div className="ielts-intro__body">
          {score !== null && score !== undefined && (
            <div className="ielts-score-card">
              <span className="ielts-score-card__label">Điểm số của bạn</span>
              <span className="ielts-score-card__value">{score}%</span>
            </div>
          )}

          {message && (
            <div className="ielts-instructions" style={{ textAlign: "center" }}>
              <div dangerouslySetInnerHTML={{ __html: message }} />
            </div>
          )}

          {reviewAnswers.length > 0 && (
            <section className="ielts-review" aria-label="Answer review">
              <h3 style={{ margin: 0, fontSize: "var(--text-lg)" }}>Answer review</h3>
              {reviewAnswers.map((item) => (
                <article key={item.questionId} className="ielts-review__item">
                  <h4 className="ielts-review__q">
                    {item.questionText || `Question ${item.questionId}`}
                  </h4>
                  <p className="ielts-review__line">Your answer: {displayAnswer(item.answer)}</p>
                  {item.requiresManualGrading ? (
                    <p className="ielts-review__line">Awaiting manual grading.</p>
                  ) : item.breakdown?.map((part, index) => (
                    <p key={`${item.questionId}-${index}`} className="ielts-review__line">
                      Correct answer: {displayAnswer(part.correctAnswer)}
                    </p>
                  ))}
                  {item.explanation && (
                    <p className="ielts-review__line">Explanation: {item.explanation}</p>
                  )}
                </article>
              ))}
            </section>
          )}
          {children && <div className="ielts-intro__cta">{children}</div>}
        </div>
      </div>
    </div>
  );
};

export default QuizSubmitScreen;
