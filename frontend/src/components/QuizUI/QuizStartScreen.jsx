import React from "react";
import { useExamPreferences } from "./ExamChrome";
import "../../styles/ielts-tokens.css";
import "../../styles/ielts-utilities.css";
import "../../styles/exam-shell.css";

const QuizStartScreen = ({ instruction, onStart, timeLimit }) => {
  const prefs = useExamPreferences();
  return (
    <div
      className="ielts-exam ielts-center"
      data-theme={prefs.theme === "light" ? undefined : prefs.theme}
      data-textsize={prefs.textSize}
    >
      <div className="ielts-intro">
        <div className="ielts-intro__head">
          <div className="ielts-intro__icon" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <h2 className="ielts-intro__title">Hướng dẫn làm bài</h2>
          <p className="ielts-intro__sub">Vui lòng đọc kỹ thông tin trước khi bắt đầu</p>
          {Number(timeLimit) > 0 && (
            <div className="ielts-intro__meta">
              <span className="ielts-chip">⏱ {timeLimit} phút</span>
            </div>
          )}
        </div>
        <div className="ielts-intro__body">
          <div className="ielts-instructions ielts-intro__scroll">
            {instruction ? (
              <div style={{ whiteSpace: "pre-wrap" }} dangerouslySetInnerHTML={{ __html: instruction }} />
            ) : (
              <p style={{ color: "var(--text-muted)", fontStyle: "italic", textAlign: "center", margin: 0 }}>
                Không có hướng dẫn bổ sung cho bài thi này.
              </p>
            )}
          </div>
          <div className="ielts-intro__cta">
            <button type="button" className="ielts-btn ielts-btn--primary ielts-btn--lg" onClick={onStart}>
              🚀 Bắt đầu làm bài
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizStartScreen;
