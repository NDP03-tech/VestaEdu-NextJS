import React from "react";
import { useExamPreferences } from "./ExamChrome";
import "../../styles/ielts-tokens.css";
import "../../styles/ielts-utilities.css";
import "../../styles/exam-shell.css";
import "../../styles/ielts-cd.css";

/** Trang hướng dẫn trước khi thi — bố cục như màn "Test information" của IELTS thi máy. */
const QuizStartScreen = ({ instruction, onStart, timeLimit }) => {
  const prefs = useExamPreferences();
  const hasTime = Number(timeLimit) > 0;
  return (
    <div
      className="ielts-exam ielts-shell ielts-cd"
      data-theme={prefs.theme === "light" ? undefined : prefs.theme}
      data-textsize={prefs.textSize}
    >
      <header className="ielts-header">
        <div className="ielts-brand">
          <span className="ielts-brand__mark" aria-hidden="true">V</span>
          <h1 className="ielts-brand__title">Hướng dẫn làm bài</h1>
        </div>
      </header>
      <div className="ielts-cd-subbar">
        <div className="ielts-cd-subbar__copy">
          <p className="ielts-cd-subbar__title">Thông tin bài thi</p>
          <p className="ielts-cd-subbar__text">Vui lòng đọc kỹ thông tin trước khi bắt đầu</p>
        </div>
      </div>

      <main className="ielts-shell__main">
        <div className="ielts-cd-info">
          {hasTime && (
            <p className="ielts-cd-info__meta">
              Thời gian làm bài: <strong>{timeLimit} phút</strong>
            </p>
          )}
          <div className="ielts-instructions">
            {instruction ? (
              <div style={{ whiteSpace: "pre-wrap" }} dangerouslySetInnerHTML={{ __html: instruction }} />
            ) : (
              <p style={{ color: "var(--text-muted)", fontStyle: "italic", margin: 0 }}>
                Không có hướng dẫn bổ sung cho bài thi này.
              </p>
            )}
          </div>
          <p className="ielts-cd-info__note">
            Khi bạn bấm <strong>Bắt đầu làm bài</strong>, đồng hồ sẽ chạy và không thể tạm dừng.
          </p>
        </div>
      </main>

      <footer className="ielts-footer">
        <div className="ielts-footer__nav" />
        <div className="ielts-footer__actions">
          <button type="button" className="ielts-btn ielts-btn--primary" onClick={onStart}>
            Bắt đầu làm bài →
          </button>
        </div>
      </footer>
    </div>
  );
};

export default QuizStartScreen;
