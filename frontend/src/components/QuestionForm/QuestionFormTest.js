import React, { useState, useEffect, useRef } from "react";
import RichTextEditor from "../Editor/RichTextEditor";
import ReadingTaskEditor from "../Editor/ReadingTaskEditor";
import EditorSection from "../Editor/EditorSection";
import ExplanationEditor from "../Explanation/ExplanationEditor";
import QuestionType, { questionTypeLabel } from "../QuestionType";
import { message, Modal } from "antd";
import CheckboxesEditor from "../Editor/CheckboxEditor";
import MultipleChoiceEditor from "../Editor/MultipleChoiceEditor";

/* ------------------------------------------------------------------ */
/* Small presentational helpers                                        */
/* ------------------------------------------------------------------ */

const Badge = ({ className = "", children }) => (
  <span
    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}
  >
    {children}
  </span>
);

const inputClass =
  "w-full rounded-md border border-[color:var(--va-border-strong)] bg-[var(--va-bg-surface)] px-3 py-2 text-sm text-[color:var(--va-text)] " +
  "placeholder:text-[color:var(--va-text-subtle)] focus:border-[color:var(--va-brand)] focus:outline-none focus:ring-2 focus:ring-[color:var(--va-brand)]";

const hasOptionsType = (type) => type === "checkboxes" || type === "multiple-choice";

const toPayload = (v, quizId) => ({
  questionType: v.questionType,
  readingContent: v.readingContent,
  questionText: v.questionText,
  explanation: v.explanation,
  points: Number(v.points) || 0,
  gaps: v.gaps,
  dropdowns: v.dropdowns,
  hintWords: v.hintWords,
  highlights: v.highlights,
  correctAnswer: v.correctAnswer,
  quiz_id: quizId,
  ...(hasOptionsType(v.questionType) ? { options: v.options } : {}),
});

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

const QuestionFormTest = ({
  questionIndex = 0,
  questionData = {},
  onAddQuestion,
  quizId,
  onDelete,
  onFinishEdit,
  onFocusQuestion,
  onDuplicate,
  collapseCommand,
  isDirty = false,
}) => {
  const [questionType, setQuestionType] = useState("");
  const [gaps, setGaps] = useState([]);
  const [dropdowns, setDropdowns] = useState([]);
  const [options, setOptions] = useState([]);
  const [questionText, setQuestionText] = useState("");
  const [readingContent, setReadingContent] = useState("");
  const [explanation, setExplanation] = useState("");
  const [points, setPoints] = useState(0);
  const [hintWords, setHintWords] = useState([]);
  const [highlights, setHighlights] = useState([]);
  const [correctAnswer, setCorrectAnswer] = useState(null);
  const [isFocused, setIsFocused] = useState(false);
  const [questionId, setQuestionId] = useState("");
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Lệnh thu gọn / mở rộng từ thanh công cụ hoặc mục lục câu hỏi
  const mountedAt = useRef(Date.now());
  useEffect(() => {
    if (!collapseCommand || collapseCommand.at < mountedAt.current) return;
    if (collapseCommand.only != null && collapseCommand.only !== questionIndex) return;
    setIsCollapsed(collapseCommand.collapsed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collapseCommand]);

  const plainText = (html) =>
    String(html || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  /* ----------------------------- Effects ----------------------------- */

  const lastApplied = useRef(null);

  useEffect(() => {
    const values = {
      questionType: questionData.questionType || questionData.question_type || "",
      gaps: questionData.gaps || [],
      dropdowns: questionData.dropdowns || [],
      options: questionData.options || [],
      questionText: questionData.questionText || questionData.question_text || "",
      readingContent: questionData.readingContent || questionData.reading_content || "",
      explanation: questionData.explanation || "",
      points: questionData.points || 0,
      hintWords: questionData.hintWords || questionData.hint_words || [],
      highlights:
        questionData.highlights ||
        questionData.answerBlueprint?.highlights ||
        [],
      correctAnswer: questionData.correctAnswer ?? null,
    };
    setQuestionId(questionData.id || questionData.questionId || "");
    setQuestionType(values.questionType);
    setGaps(values.gaps);
    setDropdowns(values.dropdowns);
    setOptions(values.options);
    setQuestionText(values.questionText);
    setReadingContent(values.readingContent);
    setExplanation(values.explanation);
    setPoints(values.points);
    setHintWords(values.hintWords);
    setHighlights(values.highlights);
    setCorrectAnswer(values.correctAnswer);
    // Mốc "đã đồng bộ": chỉ tự ghi nhận khi người dùng sửa khác mốc này
    lastApplied.current = JSON.stringify(toPayload(values, quizId));
  }, [questionData, quizId]);

  /* ----------------------------- Handlers ---------------------------- */

  const handleFocus = () => {
    if (points === 0) setPoints("");
    setIsFocused(true);
  };

  const handleBlur = () => {
    if (points === "") setPoints(0);
    setIsFocused(false);
  };

  const handleEditorFocus = () => {
    onFocusQuestion?.(questionId);
  };

  const handleCreateGap = (selectedText, startPosition) => {
    const newGap = {
      correct_answers: [selectedText],
      position: startPosition,
      length: selectedText.length,
    };
    setGaps((prev) => [...prev, newGap]);
  };

  const handleCreateMultipleGap = (selectedText, startPosition) => {
    const answers = selectedText
      .split("#")
      .map((ans) => ans.trim())
      .filter(Boolean);

    if (answers.length < 2) {
      message.warning("Ô trống nhiều đáp án cần ít nhất 2 đáp án, ngăn cách bằng dấu #");
      return;
    }

    const newGap = {
      correct_answers: answers,
      position: startPosition,
      length: selectedText.length,
    };
    setGaps((prev) => [...prev, newGap]);
  };

  const handleDeleteGap = (deletedText) => {
    setGaps((prevGaps) => {
      const newGaps = prevGaps.filter(
        (gap) => !gap.correct_answers.includes(deletedText),
      );
      console.log("🔁 Gaps after deletion:", newGaps);
      return newGaps;
    });
  };

  const handleAddHint = (word, hint) => {
    setHintWords((prev) => [...prev, { word, hint }]);
  };

  const handleCreateDropdown = (dropdownData) => {
    setDropdowns((prev) => [...prev, dropdownData]);
  };

  const buildPayload = () =>
    toPayload(
      {
        questionType,
        readingContent,
        questionText,
        explanation,
        points,
        gaps,
        dropdowns,
        hintWords,
        highlights,
        correctAnswer,
        options,
      },
      quizId,
    );

  // Tự ghi nhận thay đổi lên trang cha sau 0,5 giây không gõ — không cần bấm nút
  const payloadJson = JSON.stringify(buildPayload());
  useEffect(() => {
    if (payloadJson === lastApplied.current) return undefined;
    const timer = setTimeout(() => {
      lastApplied.current = payloadJson;
      onFinishEdit?.(
        { ...JSON.parse(payloadJson), ...(questionId ? { id: questionId } : {}) },
        questionIndex,
      );
    }, 500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payloadJson]);

  const handleDelete = () => {
    Modal.confirm({
      title: `Xoá câu hỏi ${questionIndex + 1}?`,
      content: "Câu hỏi sẽ bị xoá khỏi bài sau khi bạn bấm Lưu quiz.",
      okText: "Xoá câu hỏi",
      okButtonProps: { danger: true },
      cancelText: "Huỷ",
      onOk: () => onDelete?.(questionIndex, questionId),
    });
  };

  /* ------------------------------ Render ----------------------------- */

  const summary = plainText(questionText);

  return (
    <div id={`qcard-${questionIndex}`} className="qb-question scroll-mt-[150px]">
      <div className="qb-question__card overflow-hidden rounded-xl border border-[color:var(--va-border)] bg-[var(--va-bg-surface)] shadow-sm transition-shadow hover:shadow-md">
        {/* Header */}
        <div className="qb-question__header flex items-center gap-3 px-4 py-3">
          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            aria-expanded={!isCollapsed}
            aria-label={isCollapsed ? "Mở rộng câu hỏi" : "Thu gọn câu hỏi"}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 border-0 bg-transparent p-0 text-left"
          >
            <span className="qb-question__number flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--va-brand-soft)] text-sm font-bold text-[color:var(--va-brand-text)]">
              {questionIndex + 1}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <Badge className="bg-[var(--va-brand-soft)] text-[color:var(--va-brand-text)]">
                  {questionTypeLabel(questionType)}
                </Badge>
                {!questionId && (
                  <Badge className="bg-[var(--va-warning-soft)] text-[color:var(--va-warning-text)]">Mới</Badge>
                )}
                {questionId && isDirty && (
                  <Badge className="bg-[var(--va-warning-soft)] text-[color:var(--va-warning-text)]">Đã sửa</Badge>
                )}
              </span>
              {isCollapsed && (
                <span className="mt-1 block truncate text-sm text-[color:var(--va-text-muted)]">
                  {summary || "(Chưa có nội dung)"}
                </span>
              )}
            </span>
            <span className="text-xs text-[color:var(--va-text-subtle)]" aria-hidden="true">
              {isCollapsed ? "▶" : "▼"}
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-2">
            {onDuplicate && (
              <button
                type="button"
                onClick={() => onDuplicate(questionIndex)}
                className="cursor-pointer rounded-md border border-[color:var(--va-border-strong)] bg-[var(--va-bg-surface)] px-3 py-1.5 text-sm font-medium text-[color:var(--va-text-muted)] transition-colors hover:bg-[var(--va-bg-surface-2)]"
              >
                Nhân bản
              </button>
            )}
            <button
              type="button"
              onClick={handleDelete}
              className="cursor-pointer rounded-md border border-[color:var(--va-danger)] bg-[var(--va-bg-surface)] px-3 py-1.5 text-sm font-medium text-[color:var(--va-danger)] transition-colors hover:bg-[var(--va-danger)] hover:text-[color:var(--va-text-on-brand)]"
            >
              Xoá
            </button>
          </div>
        </div>

        {/* Body */}
        {!isCollapsed && (
          <div className="qb-question__body space-y-5 border-t border-[color:var(--va-border)] bg-[var(--va-bg-app)] px-5 py-6">
            {/* Settings */}
            <div className="qb-question__settings flex flex-col gap-4 rounded-lg border border-[color:var(--va-border)] bg-[var(--va-bg-surface)] p-4 sm:flex-row">
              <div className="flex flex-1 flex-col gap-1.5">
                <label className="text-sm font-medium text-[color:var(--va-text-muted)]">
                  Loại câu hỏi
                </label>
                <QuestionType
                  questionType={questionType}
                  setQuestionType={setQuestionType}
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:w-40">
                <label
                  htmlFor="points"
                  className="text-sm font-medium text-[color:var(--va-text-muted)]"
                >
                  Điểm mỗi chỗ trống
                </label>
                <input
                  type="number"
                  id="points"
                  className={inputClass}
                  value={isFocused ? points : points === 0 ? "" : points}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  onChange={(e) => setPoints(Number(e.target.value))}
                  placeholder="0"
                />
              </div>
            </div>

            {/* Question content */}
            {questionType === "reading" ? (
              <ReadingTaskEditor
                readingContent={readingContent}
                setReadingContent={setReadingContent}
                questionText={questionText}
                setQuestionText={setQuestionText}
                onCreateGap={handleCreateGap}
                onCreateDropdown={handleCreateDropdown}
                onFocus={handleEditorFocus}
              />
            ) : (
              <>
                <EditorSection label="Nội dung câu hỏi">
                  <RichTextEditor
                    key={questionData?.id || "new"}
                    value={questionText}
                    onChange={setQuestionText}
                    onDeleteGap={handleDeleteGap}
                    onCreateMultipleGap={handleCreateMultipleGap}
                    onCreateGap={handleCreateGap}
                    onAddHint={handleAddHint}
                    onCreateDropdown={handleCreateDropdown}
                    onFocus={handleEditorFocus}
                  />
                </EditorSection>

                {questionType === "multiple-choice" && (
                  <EditorSection label="Các đáp án">
                    <MultipleChoiceEditor
                      questionText={questionText}
                      setQuestionText={setQuestionText}
                      options={options}
                      setOptions={setOptions}
                    />
                  </EditorSection>
                )}

                {questionType === "checkboxes" && (
                  <EditorSection label="Các đáp án (chọn nhiều)">
                    <CheckboxesEditor
                      options={options}
                      setOptions={setOptions}
                    />
                  </EditorSection>
                )}
              </>
            )}

            {/* Explanation */}
            <EditorSection label="Giải thích đáp án (không bắt buộc)">
              <ExplanationEditor
                value={explanation}
                onChange={setExplanation}
              />
            </EditorSection>

            <p className="m-0 text-center text-xs text-[color:var(--va-text-subtle)]">
              Thay đổi được ghi nhận tự động. Bấm <b>Lưu quiz</b> ở thanh trên để lưu lên hệ thống.
            </p>

            {/* Stats */}
            {(gaps.length > 0 ||
              dropdowns.length > 0 ||
              hintWords.length > 0) && (
              <div className="flex flex-wrap justify-center gap-4 rounded-lg border border-[color:var(--va-border)] bg-[var(--va-bg-surface)] px-4 py-3 text-sm text-[color:var(--va-text-subtle)]">
                {dropdowns.length > 0 && (
                  <span>Dropdown: {dropdowns.length}</span>
                )}
                {hintWords.length > 0 && <span>Gợi ý: {hintWords.length}</span>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuestionFormTest;
