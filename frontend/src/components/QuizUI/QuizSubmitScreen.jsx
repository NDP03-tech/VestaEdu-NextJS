import React from "react";
import { useExamPreferences } from "./ExamChrome";
import "../../styles/ielts-tokens.css";
import "../../styles/ielts-utilities.css";
import "../../styles/exam-shell.css";
import "../../styles/ielts-cd.css";

const displayAnswer = (value) => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "string" || typeof value === "number") return value;
  return JSON.stringify(value);
};

const QuizSubmitScreen = ({ score, message, reviewAnswers = [], children }) => {
  const prefs = useExamPreferences();
  return (
    <div
      className="ielts-exam ielts-shell ielts-cd"
      data-theme={prefs.theme === "light" ? undefined : prefs.theme}
      data-textsize={prefs.textSize}
    >
      <header className="ielts-header">
        <div className="ielts-brand">
          <span className="ielts-brand__mark" aria-hidden="true">V</span>
          <h1 className="ielts-brand__title">Kết thúc bài thi</h1>
        </div>
      </header>

      <main className="ielts-shell__main">
        <div className="ielts-cd-info ielts-cd-info--center">
          <div className="ielts-cd-finish__tick" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <polyline strokeLinecap="round" strokeLinejoin="round" points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2 className="ielts-cd-finish__title">Nộp bài thành công!</h2>
          <p className="ielts-cd-info__meta">Bạn đã hoàn thành bài kiểm tra</p>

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
            <section className="ielts-review" aria-label="Answer review" style={{ textAlign: "start" }}>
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
        </div>
      </main>

      {children && (
        <footer className="ielts-footer">
          <div className="ielts-footer__nav" />
          <div className="ielts-footer__actions">{children}</div>
        </footer>
      )}
    </div>
  );
};

export default QuizSubmitScreen;
