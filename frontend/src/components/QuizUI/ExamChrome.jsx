import React, { useEffect, useRef, useState } from "react";
import useExamPreferences, { EXAM_THEMES, EXAM_TEXT_SIZES } from "./useExamPreferences";

export { useExamPreferences };

const ClockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 6v6l4 2" />
  </svg>
);
const GearIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="12" cy="12" r="3" />
    <path strokeLinecap="round" d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z" />
  </svg>
);

export const timerState = (secondsLeft) =>
  secondsLeft <= 120 ? "danger" : secondsLeft <= 600 ? "warning" : "normal";

export function ExamSettings({ prefs }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button type="button" className="ielts-iconbtn" aria-label="Cài đặt hiển thị" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <GearIcon />
      </button>
      {open && (
        <div className="ielts-popover" role="dialog" aria-label="Cài đặt hiển thị">
          <div>
            <p className="ielts-popover__label">Giao diện</p>
            <div className="ielts-segmented">
              {EXAM_THEMES.map(([value, label]) => (
                <button key={value} type="button" aria-pressed={prefs.theme === value} onClick={() => prefs.setTheme(value)}>{label}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="ielts-popover__label">Cỡ chữ</p>
            <div className="ielts-segmented">
              {EXAM_TEXT_SIZES.map(([value, label]) => (
                <button key={value} type="button" aria-pressed={prefs.textSize === value} aria-label={`Cỡ chữ ${label}`} onClick={() => prefs.setTextSize(value)}>{label}</button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function ExamHeader({
  headerText,
  answered,
  total,
  hasTimer,
  secondsLeft,
  formatTime,
  prefs,
  progressPct,
  onExit,
  children,
}) {
  return (
    <div className="ielts-sticky-top">
      <header className="ielts-header">
        <div className="ielts-brand">
          <span className="ielts-brand__mark" aria-hidden="true">V</span>
          {headerText ? (
            <h1 className="ielts-brand__title" dangerouslySetInnerHTML={{ __html: headerText }} />
          ) : (
            <h1 className="ielts-brand__title">Bài kiểm tra</h1>
          )}
        </div>
        <div className="ielts-header__tools">
          {total > 0 && (
            <span className="ielts-header__progress" aria-label={`Đã trả lời ${answered} trên ${total} câu`}>
              <strong>{answered}</strong>/{total} đã làm
            </span>
          )}
          {hasTimer && (
            <div className="ielts-timer" data-state={timerState(secondsLeft)} role="timer" aria-label="Thời gian còn lại">
              <ClockIcon />
              <span className="tabular">{formatTime(secondsLeft)}</span>
              <span className="ielts-timer__label">còn lại</span>
            </div>
          )}
          <ExamSettings prefs={prefs} />
          {onExit && (
            <button type="button" className="ielts-cd-exit" onClick={onExit}>
              Thoát
            </button>
          )}
        </div>
      </header>
      <div className="ielts-progress" aria-hidden="true"><span style={{ width: `${progressPct}%` }} /></div>
      {children}
    </div>
  );
}

/** Thanh phụ kiểu IELTS: "Part 1" + dòng hướng dẫn, bên phải là nút phụ (vd. đánh dấu xem lại). */
export function ExamSubBar({ title, text, children }) {
  return (
    <div className="ielts-cd-subbar">
      <div className="ielts-cd-subbar__copy">
        <p className="ielts-cd-subbar__title">{title}</p>
        {text && <p className="ielts-cd-subbar__text">{text}</p>}
      </div>
      {children && <div className="ielts-cd-subbar__actions">{children}</div>}
    </div>
  );
}

const QuestionPill = ({ it, onPick }) => (
  <button
    type="button"
    className="ielts-q-pill"
    data-answered={it.answered ? "true" : undefined}
    data-flagged={it.flagged ? "true" : undefined}
    data-current={it.current ? "true" : undefined}
    aria-label={`Câu ${it.number}${it.answered ? ", đã trả lời" : ""}${it.flagged ? ", đã đánh dấu" : ""}`}
    aria-current={it.current ? "true" : undefined}
    onClick={() => onPick(it)}
  >
    {it.number}
  </button>
);

/**
 * Thanh điều hướng chân trang.
 * - Có `parts`: kiểu IELTS thi máy (Part đang mở hiện đủ số câu, các Part khác thu gọn "đã làm / tổng").
 * - Không có `parts`: danh sách câu hỏi phẳng như cũ.
 */
export function ExamNavigator({ items, parts, onPick, onPickPart, children }) {
  return (
    <footer className="ielts-footer">
      <nav className="ielts-footer__nav ielts-cd-parts" aria-label="Danh sách câu hỏi">
        {parts && parts.length > 0
          ? parts.map((part) =>
              part.active ? (
                <div key={part.key} className="ielts-cd-part" data-active="true">
                  <span className="ielts-cd-part__label">{part.label}</span>
                  <div className="ielts-cd-part__nums">
                    {part.items.map((it) => (
                      <QuestionPill key={it.key} it={it} onPick={onPick} />
                    ))}
                  </div>
                </div>
              ) : (
                <button
                  key={part.key}
                  type="button"
                  className="ielts-cd-part"
                  aria-label={`${part.label}, đã làm ${part.answered} trên ${part.items.length} câu`}
                  onClick={() => onPickPart?.(part)}
                >
                  <span className="ielts-cd-part__label">{part.label}</span>
                  <span className="ielts-cd-part__count">
                    {part.answered} / {part.items.length}
                  </span>
                </button>
              ),
            )
          : items.map((it) => <QuestionPill key={it.key} it={it} onPick={onPick} />)}
      </nav>
      <div className="ielts-legend" aria-hidden="true">
        <span><i data-k="answered" />Đã làm</span>
        <span><i data-k="flagged" />Đánh dấu</span>
        <span><i />Chưa làm</span>
      </div>
      <div className="ielts-footer__actions">{children}</div>
    </footer>
  );
}

export function ConfirmSubmitModal({ open, total, answered, flagged, onCancel, onConfirm }) {
  const confirmRef = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    confirmRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && onCancel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onCancel]);
  if (!open) return null;
  const unanswered = Math.max(0, total - answered);
  return (
    <div className="ielts-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="ielts-modal" role="dialog" aria-modal="true" aria-labelledby="ielts-confirm-title">
        <h2 id="ielts-confirm-title" className="ielts-modal__title">Kết thúc bài thi?</h2>
        <p className="ielts-modal__body">Sau khi nộp bài, bạn sẽ không thể quay lại để sửa đáp án.</p>
        <ul className="ielts-modal__list">
          <li><span>Đã trả lời</span><b>{answered}/{total}</b></li>
          <li data-warn={unanswered > 0 ? "true" : undefined}><span>Chưa trả lời</span><b>{unanswered}</b></li>
          <li data-warn={flagged > 0 ? "true" : undefined}><span>Đánh dấu xem lại</span><b>{flagged}</b></li>
        </ul>
        <div className="ielts-modal__actions">
          <button type="button" className="ielts-btn" onClick={onCancel}>Quay lại bài thi</button>
          <button type="button" ref={confirmRef} className="ielts-btn ielts-btn--primary" onClick={onConfirm}>Nộp bài</button>
        </div>
      </div>
    </div>
  );
}
