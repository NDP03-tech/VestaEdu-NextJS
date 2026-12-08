import React, { useState, useEffect, useMemo, useRef } from "react";
import QuestionRenderer from "../QuestionRenderer";
import { prepareShuffledQuestions } from "./quizShuffle";
import {
  ExamHeader,
  ExamSubBar,
  ExamNavigator,
  ConfirmSubmitModal,
  useExamPreferences,
} from "./ExamChrome";
import "../../styles/ielts-tokens.css";
import "../../styles/ielts-utilities.css";
import "../../styles/exam-shell.css";
import "../../styles/ielts-cd.css";

const EMPTY_ATTEMPT_STATE = Object.freeze({});
const AUTO_SUBMIT_RETRY_DELAY = 3000;

const getRemainingSeconds = (deadline, serverNow, timeLimit, elapsed) => {
  const deadlineTime =
    deadline == null ? Number.NaN : new Date(deadline).getTime();
  const serverTime =
    serverNow == null ? Number.NaN : new Date(serverNow).getTime();
  if (Number.isFinite(deadlineTime) && Number.isFinite(serverTime)) {
    return Math.max(0, Math.ceil((deadlineTime - serverTime) / 1000));
  }
  const remaining = Number(timeLimit) * 60 - elapsed;
  return Number.isFinite(remaining) ? Math.max(0, Math.ceil(remaining)) : 0;
};

const hasValue = (v) => {
  if (v == null) return false;
  if (typeof v === "string") return v.trim() !== "";
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === "object") return Object.values(v).some(hasValue);
  return true;
};

const questionKind = (q) => q?.questionType || q?.question_type;
const isReadingQuestion = (q) =>
  questionKind(q) === "reading" && Boolean(q?.readingContent || q?.reading_content);
const isWritingQuestion = (q) => questionKind(q) === "essay";
/** Dạng cần màn hình chia đôi: Reading (bài đọc | câu hỏi) và Writing (đề | bài viết). */
const isSplitQuestion = (q) => isReadingQuestion(q) || isWritingQuestion(q);

/** Mỗi bài Reading là một Part riêng; các câu thường liền nhau gom chung một Part. */
const buildPartRanges = (questions) => {
  const ranges = [];
  questions.forEach((q, index) => {
    const last = ranges[ranges.length - 1];
    const reading = isSplitQuestion(q);
    if (last && !reading && !last.reading) {
      last.end = index;
    } else {
      ranges.push({ start: index, end: index, reading });
    }
  });
  return ranges;
};

const formatRange = (from, to) => (from === to ? `${from}` : `${from}–${to}`);

const QuizRunner = ({
  questions = [],
  headerText,
  onePerPage,
  onAnswerChange,
  correctAnswers = [],
  onSubmit,
  showCorrectAnswer,
  timeLimit,
  hasSubmitted,
  scoreAfterSubmit,
  deadline,
  serverNow,
  initialAnswers = {},
  initialState = EMPTY_ATTEMPT_STATE,
  onAttemptStateChange,
  uiSettings = {},
  resultId = "",
  onExit,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flaggedQuestionIds, setFlaggedQuestionIds] = useState([]);
  const elapsedRef = useRef(0);
  const [secondsLeft, setSecondsLeft] = useState(
    () =>
      getRemainingSeconds(
        deadline,
        serverNow,
        timeLimit,
        Number(initialState?.elapsed) || 0,
      ),
  );
  const [autoSubmitStatus, setAutoSubmitStatus] = useState(null);
  const autoSubmitStartedRef = useRef(false);
  const autoSubmitRetryCountRef = useRef(0);
  const onSubmitRef = useRef(onSubmit);
  useEffect(() => {
    onSubmitRef.current = onSubmit;
  }, [onSubmit]);
  const [frozenAnswers, setFrozenAnswers] = useState(null);
  const prefs = useExamPreferences();
  const [localAnswers, setLocalAnswers] = useState({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const showQuestionNumbers = uiSettings.showQuestionNumbers ?? true;
  const displayedQuestions = useMemo(
    () => prepareShuffledQuestions(questions, uiSettings.shuffle, resultId),
    [questions, uiSettings.shuffle, resultId],
  );
  const hasServerDeadline =
    deadline != null &&
    serverNow != null &&
    Number.isFinite(new Date(deadline).getTime()) &&
    Number.isFinite(new Date(serverNow).getTime());
  const hasCountdown = Number(timeLimit) > 0 || hasServerDeadline;

  useEffect(() => {
    const savedState =
      initialState && typeof initialState === "object"
        ? initialState
        : EMPTY_ATTEMPT_STATE;
    const restoredElapsed = Number(savedState.elapsed);
    const elapsed = Number.isFinite(restoredElapsed)
      ? Math.max(0, Math.floor(restoredElapsed))
      : 0;
    const restoredIndex = displayedQuestions.findIndex(
      (question) =>
        String(question.id) === String(savedState.currentQuestion),
    );
    const questionIds = new Set(
      questions.map((question) => String(question.id)),
    );
    const restoredFlags = Array.isArray(savedState.flagged)
      ? [...new Set(
          savedState.flagged.filter((id) => questionIds.has(String(id))),
        )]
      : [];

    setCurrentIndex(restoredIndex >= 0 ? restoredIndex : 0);
    setFlaggedQuestionIds(restoredFlags);
    elapsedRef.current = elapsed;
    setSecondsLeft(getRemainingSeconds(deadline, serverNow, timeLimit, elapsed));
    setFrozenAnswers(null);
  }, [
    deadline,
    displayedQuestions,
    initialState,
    questions,
    serverNow,
    timeLimit,
    resultId,
  ]);

  useEffect(() => {
    if (!hasCountdown || hasSubmitted) return undefined;

    const interval = setInterval(() => {
      setSecondsLeft((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [hasCountdown, hasSubmitted]);

  useEffect(() => {
    if (hasSubmitted) {
      autoSubmitStartedRef.current = false;
      autoSubmitRetryCountRef.current = 0;
      setAutoSubmitStatus(null);
      return undefined;
    }
    if (!hasCountdown || secondsLeft > 0) {
      autoSubmitStartedRef.current = false;
      return undefined;
    }
    if (autoSubmitStartedRef.current) return undefined;

    autoSubmitStartedRef.current = true;
    let active = true;
    let retryTimer;
    const submitAutomatically = async () => {
      if (!active) return;
      setAutoSubmitStatus("submitting");
      try {
        await onSubmitRef.current?.({ automatic: true });
        if (active) {
          autoSubmitRetryCountRef.current = 0;
          setAutoSubmitStatus(null);
        }
      } catch (error) {
        if (!active) return;
        const retryable =
          error instanceof TypeError ||
          error?.retryable === true ||
          error?.status === 408 ||
          error?.status === 429 ||
          error?.status >= 500;
        if (retryable) {
          setAutoSubmitStatus("retrying");
          const delay = Math.min(
            AUTO_SUBMIT_RETRY_DELAY * 2 ** autoSubmitRetryCountRef.current,
            30_000,
          );
          autoSubmitRetryCountRef.current += 1;
          retryTimer = setTimeout(submitAutomatically, delay);
        } else {
          autoSubmitStartedRef.current = false;
          autoSubmitRetryCountRef.current = 0;
          setAutoSubmitStatus("failed");
        }
      }
    };

    submitAutomatically();
    return () => {
      active = false;
      clearTimeout(retryTimer);
    };
  }, [hasCountdown, hasSubmitted, secondsLeft]);

  useEffect(() => {
    if (hasSubmitted) return undefined;

    const interval = setInterval(() => {
      const elapsed = elapsedRef.current + 1;
      elapsedRef.current = elapsed;

      if (elapsed % 30 === 0) {
        onAttemptStateChange?.({
          currentQuestion: displayedQuestions[currentIndex]?.id ?? null,
          flagged: flaggedQuestionIds,
          elapsed,
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [
    currentIndex,
    displayedQuestions,
    flaggedQuestionIds,
    hasSubmitted,
    onAttemptStateChange,
  ]);

  const normalizedAnswers = useMemo(() => {
    if (Array.isArray(initialAnswers)) {
      return initialAnswers.reduce((acc, curr) => {
        const questionId = curr?.questionId ?? curr?.question;
        if (questionId != null) acc[questionId] = curr.answer;
        return acc;
      }, {});
    }
    return initialAnswers;
  }, [initialAnswers]);

  useEffect(() => {
    if (hasSubmitted && !frozenAnswers) {
      setFrozenAnswers({ ...normalizedAnswers });
    }
  }, [hasSubmitted, frozenAnswers, normalizedAnswers]);

  const formatTime = (secs) => {
    const m = String(Math.floor(secs / 60)).padStart(2, "0");
    const s = String(secs % 60).padStart(2, "0");
    return `${m}:${s}`;
  };


  const getAttemptState = (
    questionIndex = currentIndex,
    flagged = flaggedQuestionIds,
  ) => ({
    currentQuestion: displayedQuestions[questionIndex]?.id ?? null,
    flagged,
    elapsed: elapsedRef.current,
  });

  const changeCurrentIndex = (index) => {
    setCurrentIndex(index);
    onAttemptStateChange?.(getAttemptState(index));
  };

  const toggleFlaggedQuestion = (questionId) => {
    const nextFlags = flaggedQuestionIds.some(
      (id) => String(id) === String(questionId),
    )
      ? flaggedQuestionIds.filter((id) => String(id) !== String(questionId))
      : [...flaggedQuestionIds, questionId];
    setFlaggedQuestionIds(nextFlags);
    onAttemptStateChange?.(getAttemptState(currentIndex, nextFlags));
  };

  const renderFlagButton = (questionId) => {
    if (hasSubmitted || questionId == null) return null;

    const isFlagged = flaggedQuestionIds.some(
      (id) => String(id) === String(questionId),
    );
    return (
      <button
        type="button"
        className="ielts-btn"
        aria-label={isFlagged ? "Unmark question for review" : "Mark question for review"}
        aria-pressed={isFlagged}
        onClick={() => toggleFlaggedQuestion(questionId)}
      >
        {isFlagged ? "Marked for review" : "Mark for review"}
      </button>
    );
  };

  const buildPrefilledAnswers = (question) => {
    const result = {};
    let index = 0;

    const items = [
      ...(question.gaps?.map((g) => ({ ...g, type: "gap" })) || []),
      ...(question.hintWords?.map((h) => ({ ...h, type: "hint" })) || []),
      ...(question.dropdowns?.map((d) => ({ ...d, type: "dropdown" })) || []),
    ].sort((a, b) => a.position - b.position);

    items.forEach((item) => {
      if (item.type === "gap")
        result[`gap_${index}`] = item.correct_answers?.[0] || "";
      else if (item.type === "hint") result[`gap_${index}`] = item.word || "";
      else if (item.type === "dropdown")
        result[`gap_${index}`] = item.correct_answer || "";
      index++;
    });

    return result;
  };

  const getInitialAnswerForQuestion = (question) => {
    const answer = normalizedAnswers[question.id];
    const type = question.questionType || question.question_type;

    if (questions?.visibleTo === "everyone_record") {
      return buildPrefilledAnswers(question);
    }

    switch (type) {
      case "checkboxes":
        if (Array.isArray(answer)) return answer;
        if (typeof answer === "string") {
          try {
            const parsed = JSON.parse(answer);
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return [];
          }
        }
        return [];
      case "find-highlight":
        return Array.isArray(answer) ? answer : [];
      case "blank-boxes":
      case "generated-dropdowns":
      case "drag-drop-matching":
      case "reading": // đáp án Reading là object {gap_0, dropdown_0, ...}; phải khôi phục khi quay lại câu
        return typeof answer === "object" && answer !== null ? answer : {};
      case "multiple-choice":
      case "essay":
      case "speaking":
        return typeof answer === "string" ? answer : "";
      default:
        return answer;
    }
  };

  const hasReading = displayedQuestions.some(isSplitQuestion);
  const shouldShowOnePerPage =
    (onePerPage || hasReading) && displayedQuestions.length > 1;

  const isAnswered = (q) =>
    hasValue(localAnswers[q.id] !== undefined ? localAnswers[q.id] : normalizedAnswers?.[q.id]);
  const isFlaggedId = (id) =>
    flaggedQuestionIds.some((f) => String(f) === String(id));
  const total = displayedQuestions.length;
  const answeredCount = displayedQuestions.filter(isAnswered).length;
  const progressPct = total
    ? shouldShowOnePerPage
      ? ((currentIndex + 1) / total) * 100
      : (answeredCount / total) * 100
    : 0;

  const handleAnswer = (questionId, answer, state) => {
    setLocalAnswers((prev) => ({ ...prev, [questionId]: answer }));
    onAnswerChange?.(questionId, answer, state);
  };

  const navItems = displayedQuestions.map((q, i) => ({
    key: q.id ?? i,
    id: q.id,
    index: i,
    number: i + 1,
    answered: isAnswered(q),
    flagged: isFlaggedId(q.id),
    current: i === currentIndex,
  }));

  const partRanges = buildPartRanges(displayedQuestions);
  const parts = partRanges.map((range, i) => {
    const items = navItems.slice(range.start, range.end + 1);
    return {
      key: `part-${i}`,
      label: partRanges.length > 1 ? `Part ${i + 1}` : "Câu hỏi",
      items,
      answered: items.filter((it) => it.answered).length,
      active: currentIndex >= range.start && currentIndex <= range.end,
      range,
    };
  });
  const activePart = parts.find((part) => part.active) || parts[0];

  const pickPart = (part) => pickQuestion(part.items[0]);

  const pickQuestion = (item) => {
    if (shouldShowOnePerPage) {
      changeCurrentIndex(item.index);
      return;
    }
    setCurrentIndex(item.index);
    const el = document.getElementById(`q-${item.id}`);
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const requestSubmit = () => setConfirmOpen(true);
  const confirmSubmit = () => {
    setConfirmOpen(false);
    onSubmit?.();
  };

  const renderQuestion = (q, index, single) => (
    <QuestionRenderer
      key={single ? q?.id : undefined}
      question={q}
      showCorrectAnswer={single ? showCorrectAnswer || hasSubmitted : hasSubmitted}
      hasSubmitted={hasSubmitted}
      frozenAnswer={frozenAnswers?.[q.id]}
      correctAnswers={correctAnswers}
      initialAnswer={getInitialAnswerForQuestion(q)}
      onAnswerChange={(questionId, answer) =>
        handleAnswer(
          questionId,
          answer,
          single ? getAttemptState() : getAttemptState(index),
        )
      }
      {...(single ? { editable: questions?.visibleTo !== "everyone_record" } : {})}
    />
  );

  const renderQuestionCard = (q, index, single) => (
    <section
      key={single ? undefined : q.id ?? index}
      id={`q-${q.id}`}
      className="ielts-qcard"
      data-current={!single && index === currentIndex ? "true" : undefined}
    >
      <div className="ielts-qcard__head">
        {showQuestionNumbers ? (
          <span className="ielts-qbadge">
            {single ? `Câu hỏi ${index + 1} / ${total}` : `Câu hỏi ${index + 1}`}
          </span>
        ) : (
          <span />
        )}
        {renderFlagButton(q.id)}
      </div>
      <div className="ielts-qcard__body">
        {renderQuestion(q, index, single)}
      </div>
    </section>
  );

  const statusMessage =
    autoSubmitStatus === "submitting"
      ? "Time expired. Submitting your answers..."
      : autoSubmitStatus === "retrying"
        ? "Submission failed. Retrying automatically..."
        : autoSubmitStatus === "failed"
          ? "Automatic submission failed. Please retry manually."
          : null;

  const currentQuestion = displayedQuestions[currentIndex];
  const splitLayout =
    isSplitQuestion(currentQuestion) && (shouldShowOnePerPage || total === 1);

  const partFirst = activePart ? activePart.items[0]?.number : 1;
  const partLast = activePart
    ? activePart.items[activePart.items.length - 1]?.number
    : total;
  const subBarTitle = parts.length > 1 ? activePart?.label : "Câu hỏi";
  const writingMin = currentQuestion?.minWords || 150;
  const subBarText = isWritingQuestion(currentQuestion)
    ? `Viết ít nhất ${writingMin} từ.`
    : splitLayout
      ? `Đọc đoạn văn và trả lời câu hỏi ${formatRange(partFirst, partLast)}.`
      : `Trả lời câu hỏi ${formatRange(partFirst, partLast)}.`;

  const notices = (
    <>
      {statusMessage && (
        <p
          role="status"
          aria-live="polite"
          className="ielts-alert"
          data-tone={autoSubmitStatus === "failed" ? "danger" : "info"}
        >
          {statusMessage}
        </p>
      )}

      {hasSubmitted && (
        <div className="ielts-result-banner">
          <div>
            <h2 className="ielts-result-banner__title">Kết quả làm bài</h2>
            <p className="ielts-result-banner__sub">
              Bạn có thể xem lại chi tiết đáp án bên dưới
            </p>
          </div>
          <div className="ielts-result-banner__score">{scoreAfterSubmit}%</div>
        </div>
      )}
    </>
  );

  return (
    <div
      className="ielts-exam ielts-shell ielts-cd"
      data-theme={prefs.theme === "light" ? undefined : prefs.theme}
      data-textsize={prefs.textSize}
    >
      <ExamHeader
        headerText={headerText}
        answered={answeredCount}
        total={total}
        hasTimer={hasCountdown && !hasSubmitted}
        secondsLeft={secondsLeft}
        formatTime={formatTime}
        prefs={prefs}
        progressPct={progressPct}
        onExit={onExit}
      >
        <ExamSubBar title={subBarTitle} text={subBarText}>
          {splitLayout ? renderFlagButton(currentQuestion?.id) : null}
        </ExamSubBar>
      </ExamHeader>

      {splitLayout ? (
        <main className="ielts-shell__main" data-layout="split">
          {(statusMessage || hasSubmitted) && (
            <div className="ielts-cd-notices ielts-stack">{notices}</div>
          )}
          <section
            id={`q-${currentQuestion.id}`}
            className="ielts-cd-split-host"
            data-current="true"
          >
            {renderQuestion(currentQuestion, currentIndex, true)}
          </section>
        </main>
      ) : (
        <main className="ielts-shell__main">
          <div className="ielts-container ielts-stack">
            {notices}

            {shouldShowOnePerPage
              ? renderQuestionCard(displayedQuestions[currentIndex], currentIndex, true)
              : displayedQuestions.map((q, i) => renderQuestionCard(q, i, false))}
          </div>
        </main>
      )}

      <ExamNavigator items={navItems} parts={parts} onPick={pickQuestion} onPickPart={pickPart}>
        {shouldShowOnePerPage && (
          <>
            <button
              type="button"
              className="ielts-btn"
              disabled={currentIndex === 0}
              onClick={() => changeCurrentIndex(Math.max(0, currentIndex - 1))}
            >
              ← Câu trước
            </button>
            {currentIndex < total - 1 && (
              <button
                type="button"
                className="ielts-btn ielts-btn--primary"
                onClick={() => changeCurrentIndex(Math.min(total - 1, currentIndex + 1))}
              >
                Câu tiếp theo →
              </button>
            )}
          </>
        )}
        {!hasSubmitted && (!shouldShowOnePerPage || currentIndex === total - 1) && (
          <button type="button" className="ielts-btn ielts-btn--success" onClick={requestSubmit}>
            ✅ Nộp bài
          </button>
        )}
      </ExamNavigator>

      <ConfirmSubmitModal
        open={confirmOpen}
        total={total}
        answered={answeredCount}
        flagged={flaggedQuestionIds.length}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={confirmSubmit}
      />
    </div>
  );
};

export default QuizRunner;
