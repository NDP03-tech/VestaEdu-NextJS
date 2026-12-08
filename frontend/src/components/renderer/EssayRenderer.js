import React, { useState, useEffect, useRef, useMemo } from "react";
import ClozeTextRenderer from "./ClozeTextRenderer";
import { getEssayDisplayAnswer } from "./essayAnswer";
import SplitPane from "./SplitPane";

const EssayRenderer = ({
  question,
  initialAnswer = "",
  frozenAnswer = "",
  onAnswerChange,
  showCorrectAnswer = false,
  editable = true,
}) => {
  const hasCloze = useMemo(() => {
    return /<a\b[^>]*\bcloze\b/i.test(question?.question_text || "");
  }, [question?.question_text]);

  const extractCloze = (ans) => {
    if (ans && typeof ans === "object" && !Array.isArray(ans)) {
      const { essay, ...rest } = ans;
      return rest;
    }
    return {};
  };

  const [answer, setAnswer] = useState("");
  const [clozeAnswers, setClozeAnswers] = useState(() =>
    extractCloze(initialAnswer)
  );
  const [wordCount, setWordCount] = useState(0);
  const textAreaRef = useRef(null);

  // ✅ FIX: Thêm ref để track lần đầu load
  const isInitialMount = useRef(true);

  const minWords = question?.minWords || 150;
  const taskType = question?.taskType || "Task 1";

  // ✅ FIX: Chỉ chạy 1 lần khi component mount hoặc khi question.id thay đổi
  useEffect(() => {
    const displayAnswer = getEssayDisplayAnswer(
      showCorrectAnswer,
      frozenAnswer,
      initialAnswer,
    );

    if (showCorrectAnswer) {
      console.log(`📝 Review mode - Question ${question?.id}:`, {
        frozenAnswer,
        initialAnswer,
        using: displayAnswer,
      });
    } else {
      // Edit mode: dùng initialAnswer
      console.log(`✏️ Edit mode - Question ${question?.id}:`, {
        initialAnswer,
        using: displayAnswer,
      });
    }

    setAnswer(displayAnswer);
    updateCounts(displayAnswer);

    isInitialMount.current = false;
  }, [question?.id]); // ✅ Chỉ phụ thuộc vào question.id như BlankBoxesRenderer

  // ✅ NEW: Separate effect để handle mode changes (edit <-> review)
  useEffect(() => {
    if (isInitialMount.current) return; // Skip lần đầu

    if (showCorrectAnswer) {
      const displayAnswer = getEssayDisplayAnswer(
        showCorrectAnswer,
        frozenAnswer,
        initialAnswer,
      );
      console.log(
        `🔄 Switching to review mode - Question ${question?.id}:`,
        displayAnswer
      );
      setAnswer(displayAnswer);
      updateCounts(displayAnswer);
    }
  }, [showCorrectAnswer, frozenAnswer, initialAnswer]);

  const updateCounts = (text) => {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    setWordCount(words);
  };

  const handleChange = (e) => {
    const newValue = e.target.value;
    setAnswer(newValue);
    updateCounts(newValue);

    if (hasCloze) {
      onAnswerChange?.(question.id, { ...clozeAnswers, essay: newValue });
    } else if (
      typeof initialAnswer === "object" &&
      initialAnswer !== null &&
      !Array.isArray(initialAnswer)
    ) {
      onAnswerChange?.(question.id, { ...initialAnswer, essay: newValue });
    } else {
      onAnswerChange?.(question.id, newValue);
    }
  };

  const handleClozeChange = (key, val) => {
    const updated = {
      ...clozeAnswers,
      [key]: val,
      essay: answer,
    };
    setClozeAnswers(updated);
    onAnswerChange?.(question.id, updated);
  };

  const taskHeading = `${taskType}`;

  return (
    <SplitPane
      left={
        <div className="ielts-writing-task">
          <p className="ielts-writing-task__tag">{taskHeading}</p>
          {question.question_text ? (
            <div className="essay-content" style={{ lineHeight: 1.8, color: "var(--text-primary)" }}>
              <ClozeTextRenderer
                questionText={question.question_text}
                questionType={question.question_type || "essay"}
                answers={clozeAnswers}
                onAnswerChange={handleClozeChange}
                question={question}
                editable={editable}
                showCorrectAnswer={showCorrectAnswer}
                fontSize={16}
              />
            </div>
          ) : (
            <p style={{ color: "var(--text-muted)" }}>Chưa có nội dung đề bài.</p>
          )}
          {minWords ? (
            <p className="ielts-writing-task__req">
              Viết ít nhất <strong>{minWords} từ</strong>.
            </p>
          ) : null}
        </div>
      }
      right={
        <div className="ielts-writing-answer">
          <textarea
            ref={textAreaRef}
            className="ielts-writing-textarea"
            value={answer}
            onChange={handleChange}
            disabled={!editable}
            spellCheck={false}
            aria-label="Bài viết của bạn"
          />
          <div className="ielts-writing-count" aria-live="polite">
            Số từ: <strong>{wordCount}</strong>
            {minWords ? <span> / {minWords}</span> : null}
          </div>
        </div>
      }
    />
  );
};

export default EssayRenderer;
