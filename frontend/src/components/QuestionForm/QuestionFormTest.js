import React, { useState, useEffect } from "react";
import { Save, Check } from "lucide-react";
import RichTextEditor from "../Editor/RichTextEditor";
import ReadingTaskEditor from "../Editor/ReadingTaskEditor";
import EditorSection from "../Editor/EditorSection";
import ExplanationEditor from "../Explanation/ExplanationEditor";
import QuestionType from "../QuestionType";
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

  const hasOptions =
    questionType === "checkboxes" || questionType === "multiple-choice";

  /* ----------------------------- Effects ----------------------------- */

  useEffect(() => {
    setQuestionId(questionData.id || questionData.questionId || "");
    setQuestionType(questionData.questionType || questionData.question_type || "");
    setGaps(questionData.gaps || []);
    setDropdowns(questionData.dropdowns || []);
    setOptions(questionData.options || []);
    setQuestionText(questionData.questionText || questionData.question_text || "");
    setReadingContent(questionData.readingContent || questionData.reading_content || "");
    setExplanation(questionData.explanation || "");
    setPoints(questionData.points || 0);
    setHintWords(questionData.hintWords || questionData.hint_words || []);
    setHighlights(
      questionData.highlights ||
        questionData.answerBlueprint?.highlights ||
        [],
    );
    setCorrectAnswer(questionData.correctAnswer ?? null);
  }, [questionData]);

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
      alert("Multiple gap must contain at least 2 answers, separated by #");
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

  const buildPayload = () => ({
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
    quiz_id: quizId,
    ...(hasOptions ? { options } : {}),
  });

  const handleCreateQuestion = () => {
    onFinishEdit?.(buildPayload());
    alert("Question added to unsaved changes. Click Save quiz to persist it.");
  };

  const handleUpdateQuestion = () => {
    const updatedData = buildPayload();
    onFinishEdit?.({ ...updatedData, ...(questionId ? { id: questionId } : {}) });
    alert("Question changes are ready. Click Save quiz to persist them.");
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this question?")) {
      onDelete?.(questionIndex, questionId);
    }
  };

  /* ------------------------------ Render ----------------------------- */

  return (
    <div className="mb-8">
      <div className="overflow-hidden rounded-xl border border-[color:var(--va-border)] bg-[var(--va-bg-surface)] shadow-sm transition-shadow hover:shadow-md">
        {/* Header */}
        <div className="flex flex-col gap-3 border-b border-[color:var(--va-border)] bg-[var(--va-bg-surface)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsCollapsed(!isCollapsed)}
              aria-expanded={!isCollapsed}
              aria-label={isCollapsed ? "Expand question" : "Collapse question"}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[color:var(--va-border-strong)] bg-[var(--va-bg-surface)] text-xs text-[color:var(--va-text-muted)] transition-colors hover:bg-[var(--va-bg-surface-2)]"
            >
              {isCollapsed ? "▶" : "▼"}
            </button>

            <h5 className="m-0 flex flex-wrap items-center gap-2 text-lg font-semibold text-[color:var(--va-text)]">
              <span>Question {questionIndex + 1}</span>
              {questionId && (
                <Badge className="bg-[var(--va-success-soft)] text-[color:var(--va-success-text)]">Saved</Badge>
              )}
              {questionType && (
                <Badge className="bg-[var(--va-brand-soft)] capitalize text-[color:var(--va-brand-hover)]">
                  {questionType}
                </Badge>
              )}
            </h5>
          </div>

          <button
            type="button"
            onClick={handleDelete}
            className="cursor-pointer rounded-md border border-[color:var(--va-danger)] bg-[var(--va-bg-surface)] px-3 py-1.5 text-sm font-medium text-[color:var(--va-danger)] transition-colors hover:bg-[var(--va-danger)] hover:text-[color:var(--va-text-on-brand)]"
          >
            Delete
          </button>
        </div>

        {/* Body */}
        {!isCollapsed && (
          <div className="space-y-5 bg-[var(--va-bg-app)] px-5 py-6">
            {/* Settings */}
            <div className="flex flex-col gap-4 rounded-lg border border-[color:var(--va-border)] bg-[var(--va-bg-surface)] p-4 sm:flex-row">
              <div className="flex flex-1 flex-col gap-1.5">
                <label className="text-sm font-medium text-[color:var(--va-text-muted)]">
                  Question type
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
                  Points per gap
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
                <EditorSection label="Question text">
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
                  <EditorSection label="Answer options">
                    <MultipleChoiceEditor
                      questionText={questionText}
                      setQuestionText={setQuestionText}
                      options={options}
                      setOptions={setOptions}
                    />
                  </EditorSection>
                )}

                {questionType === "checkboxes" && (
                  <EditorSection label="Checkbox options">
                    <CheckboxesEditor
                      options={options}
                      setOptions={setOptions}
                    />
                  </EditorSection>
                )}
              </>
            )}

            {/* Explanation */}
            <EditorSection label="Explanation (optional)">
              <ExplanationEditor
                value={explanation}
                onChange={setExplanation}
              />
            </EditorSection>

            {/* Actions */}
            <div className="flex flex-col-reverse gap-3 border-t border-[color:var(--va-border)] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="m-0 text-xs leading-5 text-[color:var(--va-text-subtle)]">
                {questionId
                  ? "Your edits are staged until you save the quiz."
                  : "Add this question to your quiz, then save all changes."}
              </p>
              {!questionId ? (
                <button type="button" onClick={handleCreateQuestion}
                  className="group inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-transparent bg-[var(--va-brand)] px-6 py-3 text-sm font-semibold text-[color:var(--va-text-on-brand)] shadow-[0_6px_16px_rgba(37,99,235,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--va-brand-hover)] hover:shadow-[0_10px_22px_rgba(37,99,235,0.22)] focus:outline-none focus:ring-2 focus:ring-[color:var(--va-brand)] focus:ring-offset-2 active:translate-y-0 sm:w-auto sm:min-w-[190px]">
                  <Save size={16} className="transition-transform group-hover:scale-110" /> Save question
                </button>
              ) : (
                <button type="button" onClick={handleUpdateQuestion}
                  className="group inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[color:var(--va-brand)] bg-[var(--va-brand-soft)] px-6 py-3 text-sm font-semibold text-[color:var(--va-brand-text)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--va-brand)] hover:text-[color:var(--va-text-on-brand)] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[color:var(--va-brand)] focus:ring-offset-2 active:translate-y-0 sm:w-auto sm:min-w-[190px]">
                  <Check size={16} className="transition-transform group-hover:scale-110" /> Update question
                </button>
              )}
            </div>

            {/* Stats */}
            {(gaps.length > 0 ||
              dropdowns.length > 0 ||
              hintWords.length > 0) && (
              <div className="flex flex-wrap justify-center gap-4 rounded-lg border border-[color:var(--va-border)] bg-[var(--va-bg-surface)] px-4 py-3 text-sm text-[color:var(--va-text-subtle)]">
                {dropdowns.length > 0 && (
                  <span>Dropdowns: {dropdowns.length}</span>
                )}
                {hintWords.length > 0 && <span>Hints: {hintWords.length}</span>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuestionFormTest;
