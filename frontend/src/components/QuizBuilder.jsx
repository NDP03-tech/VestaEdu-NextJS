import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Check,
  Eye,
  FileQuestion,
  Plus,
  Save,
  X,
} from "lucide-react";
import QuizInfo from "./QuizInfo/QuizInfo";
import QuestionFormTest from "./QuestionForm/QuestionFormTest";
import questionService from "../services/questionService";
import quizService from "../services/quizService";
import { selectChangedQuestions } from "../services/quizBuilderSave";

const Spinner = ({ className = "h-4 w-4" }) => (
  <span
    className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
    aria-hidden="true"
  />
);

const QuizBuilder = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [quizInfo, setQuizInfo] = useState({});
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [focusedQuestionId, setFocusedQuestionId] = useState(null);
  const [deletedQuestionIds, setDeletedQuestionIds] = useState([]);
  const originalQuestions = useRef([]);

  const savedCount = questions.filter((question) =>
    Boolean(question.id ?? question.questionId),
  ).length;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const quizData = await quizService.getQuizById(quizId);
        setQuizInfo(quizData);

        const questionsData = await questionService.getQuestionsByQuizId(quizId);
        originalQuestions.current = questionsData;
        setQuestions(questionsData);
      } catch (err) {
        console.error("Error fetching quiz data:", err);
        alert("Failed to load quiz data.");
        navigate("/quiz-manage");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [quizId, navigate]);

  const handleSaveQuizInfo = async () => {
    setSaving(true);
    try {
      const result = await quizService.saveQuizContents(quizId, {
        quiz: quizInfo,
        questions: selectChangedQuestions(
          questions,
          originalQuestions.current,
        ),
        deletedQuestionIds,
      });
      setQuizInfo(result.quiz);
      setQuestions(result.questions);
      originalQuestions.current = result.questions;
      setDeletedQuestionIds([]);
      alert("Quiz and questions saved successfully.");
    } catch (err) {
      console.error("Error saving quiz and questions:", err);
      alert(
        err.response?.data?.message ||
          err.message ||
          "Failed to save quiz and questions.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAddQuestion = (newQuestion) => {
    if (Object.keys(newQuestion).length === 0) {
      setQuestions((previous) => [...previous, { quiz_id: quizId }]);
    } else {
      setQuestions((previous) => [...previous, newQuestion]);
    }

    window.setTimeout(() => {
      window.scrollTo({
        top: document.body.scrollHeight,
        behavior: "smooth",
      });
    }, 100);
  };

  const handleDeleteQuestion = (index, questionId) => {
    if (questionId) {
      setDeletedQuestionIds((previous) =>
        previous.includes(Number(questionId))
          ? previous
          : [...previous, Number(questionId)],
      );
    }
    setQuestions((previous) =>
      previous.filter((_, current) => current !== index),
    );
  };

  const handleFinishEdit = (updatedQuestion) => {
    setQuestions((previous) => {
      const index = previous.findIndex(
        (question) => question.id === updatedQuestion.id,
      );

      if (index !== -1) {
        const updated = [...previous];
        updated[index] = updatedQuestion;
        return updated;
      }

      const emptyIndex = previous.findIndex(
        (question) => !(question.id ?? question.questionId),
      );

      if (emptyIndex !== -1) {
        const updated = [...previous];
        updated[emptyIndex] = updatedQuestion;
        return updated;
      }

      return [...previous, updatedQuestion];
    });
  };

  const handleFocusQuestion = (questionId) => {
    setFocusedQuestionId(questionId);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[var(--va-bg-app)] text-[color:var(--va-text-muted)]">
        <Spinner className="h-8 w-8 text-[color:var(--va-brand-text)]" />
        <p className="m-0 text-base font-medium">Loading quiz data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--va-bg-app)] pb-36 sm:pb-28">
      <header className="sticky top-0 z-40 border-b border-[color:var(--va-border)] bg-[var(--va-bg-header)]/95 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1200px] items-center gap-3 px-4 py-3 sm:px-8 sm:py-4">
          <button
            type="button"
            onClick={() => navigate("/quiz-manage")}
            aria-label="Back to quiz list"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[color:var(--va-border)] bg-[var(--va-bg-surface)] text-[color:var(--va-text-muted)] transition hover:border-[color:var(--va-brand)] hover:text-[color:var(--va-brand-text)] focus:outline-none focus:ring-2 focus:ring-[color:var(--va-brand)] focus:ring-offset-2"
          >
            <ArrowLeft size={18} />
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[color:var(--va-text-subtle)]">
              <BookOpen size={13} />
              <span>Quiz management</span>
            </div>
            <h1 className="m-0 truncate text-lg font-bold tracking-tight text-[color:var(--va-text)] sm:text-xl">
              Quiz builder
            </h1>
          </div>

          <div className="hidden items-center gap-2 rounded-full border border-[color:var(--va-border)] bg-[var(--va-bg-surface)] px-3 py-2 text-xs font-semibold text-[color:var(--va-text-muted)] sm:flex">
            <FileQuestion size={15} />
            {questions.length} {questions.length === 1 ? "question" : "questions"}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-8 sm:py-8">
        <section className="mb-8 rounded-2xl border border-[color:var(--va-border)] bg-[var(--va-bg-surface)] p-5 shadow-sm sm:p-8">
          <QuizInfo
            quizId={quizId}
            quizInfo={quizInfo}
            onQuizInfoChange={setQuizInfo}
          />
        </section>

        <section>
          <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[color:var(--va-border)] bg-[var(--va-bg-surface)] p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--va-brand-soft)] text-[color:var(--va-brand-text)]">
                <FileQuestion size={21} />
              </div>
              <div>
                <h2 className="m-0 text-lg font-bold text-[color:var(--va-text)] sm:text-xl">
                  Questions
                </h2>
                <p className="m-0 mt-0.5 text-sm text-[color:var(--va-text-subtle)]">
                  Manage the questions included in this quiz.
                </p>
              </div>
              <span className="rounded-full bg-[var(--va-bg-app)] px-2.5 py-1 text-xs font-bold text-[color:var(--va-text-muted)]">
                {questions.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleAddQuestion({})}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--va-brand)] px-4 py-2.5 text-sm font-semibold text-[color:var(--va-text-on-brand)] shadow-sm transition hover:-translate-y-0.5 hover:bg-[var(--va-brand-hover)] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[color:var(--va-brand)] focus:ring-offset-2"
            >
              <Plus size={17} />
              Add question
            </button>
          </div>

          {questions.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-[color:var(--va-border-strong)] bg-[var(--va-bg-surface)] px-6 py-16 text-center sm:px-8">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--va-brand-soft)] text-[color:var(--va-brand-text)]">
                <FileQuestion size={26} />
              </div>
              <h3 className="m-0 text-lg font-bold text-[color:var(--va-text)]">
                No questions yet
              </h3>
              <p className="mx-auto mb-5 mt-2 max-w-md text-sm leading-6 text-[color:var(--va-text-subtle)]">
                Start building your quiz by adding the first question. You can
                edit its content and answer options after creating it.
              </p>
              <button
                type="button"
                onClick={() => handleAddQuestion({})}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--va-brand)] px-5 py-2.5 text-sm font-semibold text-[color:var(--va-text-on-brand)] transition hover:bg-[var(--va-brand-hover)] focus:outline-none focus:ring-2 focus:ring-[color:var(--va-brand)] focus:ring-offset-2"
              >
                <Plus size={17} />
                Create your first question
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {questions.map((question, index) => (
                <div
                  key={question.id || question.questionId || index}
                  className={`rounded-2xl transition-shadow duration-200 ${
                    focusedQuestionId ===
                    (question.id || question.questionId)
                      ? "ring-2 ring-[color:var(--va-brand)] ring-offset-2"
                      : ""
                  }`}
                >
                  <QuestionFormTest
                    questionIndex={index}
                    questionData={question}
                    quizId={quizId}
                    onAddQuestion={handleAddQuestion}
                    onDelete={handleDeleteQuestion}
                    onFinishEdit={handleFinishEdit}
                    onFocusQuestion={handleFocusQuestion}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-[1000] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-3 rounded-2xl border border-[color:var(--va-border)] bg-[var(--va-bg-header)]/95 p-3 shadow-[0_-12px_40px_rgba(15,23,42,0.12)] backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:px-5 sm:py-3">
          <div className="flex min-w-0 items-center justify-between gap-3 sm:justify-start">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--va-brand-soft)] text-[color:var(--va-brand-text)]">
                <FileQuestion size={19} />
              </div>
              <div className="min-w-0">
                <p className="m-0 text-sm font-bold text-[color:var(--va-text)]">
                  Quiz progress
                </p>
                <p className="m-0 mt-0.5 text-xs text-[color:var(--va-text-subtle)]">
                  <span className="font-semibold text-[color:var(--va-text-muted)]">
                    {questions.length}
                  </span>{" "}
                  {questions.length === 1 ? "question" : "questions"}
                  <span className="mx-1.5 text-[color:var(--va-border-strong)]">
                    ·
                  </span>
                  <span className="font-semibold text-[color:var(--va-success-text)]">
                    {savedCount} saved
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate("/quiz-manage")}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-[color:var(--va-text-subtle)] transition hover:bg-[var(--va-bg-surface-2)] hover:text-[color:var(--va-text)] sm:hidden"
            >
              <X size={14} />
              Exit
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5">
            <button
              type="button"
              onClick={() => navigate("/quiz-manage")}
              className="hidden min-h-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold text-[color:var(--va-text-muted)] transition hover:bg-[var(--va-bg-surface-2)] hover:text-[color:var(--va-text)] focus:outline-none focus:ring-2 focus:ring-[color:var(--va-border-strong)] sm:inline-flex"
            >
              <X size={16} />
              Cancel
            </button>

            <button
              type="button"
              onClick={() => navigate(`/user/do-quiz/${quizId}`)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[color:var(--va-border-strong)] bg-[var(--va-bg-surface)] px-4 py-2.5 text-sm font-semibold text-[color:var(--va-text)] shadow-sm transition hover:border-[color:var(--va-brand)] hover:bg-[var(--va-brand-soft)] hover:text-[color:var(--va-brand-text)] focus:outline-none focus:ring-2 focus:ring-[color:var(--va-brand)] focus:ring-offset-2"
            >
              <Eye size={17} />
              Preview quiz
            </button>

            <button
              type="button"
              onClick={handleSaveQuizInfo}
              disabled={saving}
              className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[color:var(--va-brand)] bg-[var(--va-brand)] px-5 py-2.5 text-sm font-bold text-[color:var(--va-text-on-brand)] shadow-[0_6px_18px_rgba(37,99,235,0.2)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--va-brand-hover)] hover:shadow-[0_10px_24px_rgba(37,99,235,0.25)] focus:outline-none focus:ring-2 focus:ring-[color:var(--va-brand)] focus:ring-offset-2 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none"
            >
              {saving ? (
                <>
                  <Spinner />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save quiz
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizBuilder;
