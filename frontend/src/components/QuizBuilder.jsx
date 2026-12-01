import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import QuizInfo from "./QuizInfo/QuizInfo";
import QuestionFormTest from "./QuestionForm/QuestionFormTest";
import questionService from "../services/questionService";
import quizService from "../services/quizService";
import { selectChangedQuestions } from "../services/quizBuilderSave";

/* ------------------------------------------------------------------ */
/* Small presentational helpers                                        */
/* ------------------------------------------------------------------ */

const Spinner = ({ className = "h-4 w-4" }) => (
  <span
    className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
    aria-hidden="true"
  />
);

const Badge = ({ className, children }) => (
  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${className}`}>
    {children}
  </span>
);

const buttonBase =
  "inline-flex min-w-[96px] cursor-pointer items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-70";

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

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

  const savedCount = questions.filter((q) => q.id ?? q.questionId).length;

  /* ----------------------------- Effects ----------------------------- */

  useEffect(() => {
    const fetchData = async () => {
      try {
        const quizData = await quizService.getQuizById(quizId);
        setQuizInfo(quizData);

        const questionsData = await questionService.getQuestionsByQuizId(quizId);
        originalQuestions.current = questionsData;
        setQuestions(questionsData);
      } catch (err) {
        console.error("❌ Error fetching data:", err);
        alert("Failed to load quiz data.");
        navigate("/quiz-manage");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [quizId, navigate]);

  /* ----------------------------- Handlers ---------------------------- */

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
      alert("🎉 Quiz and questions saved successfully.");
    } catch (err) {
      console.error("❌ Error saving quiz and questions:", err);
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
      setQuestions((prev) => [...prev, { quiz_id: quizId }]);
    } else {
      setQuestions((prev) => [...prev, newQuestion]);
    }
    // Cuộn xuống cuối sau khi thêm
    setTimeout(() => {
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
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
    setQuestions((previous) => previous.filter((_, current) => current !== index));
  };

  const handleFinishEdit = (updatedQuestion) => {
    setQuestions((prev) => {
      const index = prev.findIndex((q) => q.id === updatedQuestion.id);
      if (index !== -1) {
        const updated = [...prev];
        updated[index] = updatedQuestion;
        return updated;
      }

      const emptyIndex = prev.findIndex((q) => !q.id);
      if (emptyIndex !== -1) {
        const updated = [...prev];
        updated[emptyIndex] = updatedQuestion;
        return updated;
      }

      return [...prev, updatedQuestion];
    });
  };

  const handleFocusQuestion = (questionId) => {
    setFocusedQuestionId(questionId);
  };

  /* ------------------------------ Render ----------------------------- */

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[var(--va-bg-app)] text-[color:var(--va-text-muted)]">
        <Spinner className="h-8 w-8 text-[color:var(--va-brand-text)]" />
        <p className="m-0 text-base font-medium">Loading quiz data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--va-bg-app)] pb-28 sm:pb-24">
      {/* Header */}
      <header className="sticky top-0 z-[1000] border-b border-[color:var(--va-border)] bg-[var(--va-bg-header)] backdrop-blur">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-3 px-4 py-4 sm:flex-row sm:items-center sm:gap-6 sm:px-8">
          <button
            type="button"
            onClick={() => navigate("/quiz-manage")}
            className="cursor-pointer rounded-md border border-[color:var(--va-border-strong)] bg-[var(--va-bg-surface)] px-3 py-1.5 text-sm font-medium text-[color:var(--va-text-muted)] transition-colors hover:bg-[var(--va-bg-surface-2)]"
          >
            ← Back to quiz list
          </button>
          <h2 className="m-0 text-2xl font-semibold tracking-tight text-[color:var(--va-text)]">
            Quiz builder
          </h2>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-8 sm:py-8">
        {/* Quiz info */}
        <section className="mb-8 rounded-xl border border-[color:var(--va-border)] bg-[var(--va-bg-surface)] p-5 shadow-sm sm:p-8">
          <QuizInfo
            quizId={quizId}
            quizInfo={quizInfo}
            onQuizInfoChange={setQuizInfo}
          />
        </section>

        {/* Questions */}
        <section>
          <div className="mb-5 rounded-xl border border-[color:var(--va-border)] bg-[var(--va-bg-surface)] px-5 py-4 shadow-sm">
            <h4 className="m-0 text-xl font-semibold text-[color:var(--va-text)]">
              Questions ({questions.length})
            </h4>
          </div>

          {questions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[color:var(--va-border-strong)] bg-[var(--va-bg-surface)] px-8 py-16 text-center">
              <h5 className="m-0 mb-2 text-xl font-semibold text-[color:var(--va-text)]">
                No questions yet
              </h5>
              <p className="m-0 text-base text-[color:var(--va-text-subtle)]">
                Click the "Add question" button below to create your first
                question.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {questions.map((question, index) => (
                <div
                  key={question.id || question.questionId || index}
                  className={`rounded-xl transition-shadow duration-200 ${
                    focusedQuestionId === (question.id || question.questionId)
                      ? "ring-4 ring-[color:var(--va-brand)]"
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

      {/* Action bar */}
      <div className="fixed inset-x-0 bottom-0 z-[1000] border-t border-[color:var(--va-border)] bg-[var(--va-bg-header)] backdrop-blur">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-3 px-4 py-3 sm:flex-row sm:justify-between sm:px-8">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Badge className="bg-[var(--va-brand-soft)] text-[color:var(--va-brand-hover)]">
              {questions.length}{" "}
              {questions.length === 1 ? "Question" : "Questions"}
            </Badge>
            {savedCount > 0 && (
              <Badge className="bg-[var(--va-success-soft)] text-[color:var(--va-success-text)]">
                {savedCount} Saved
              </Badge>
            )}
          </div>

          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:gap-3">
            <button
              type="button"
              onClick={() => handleAddQuestion({})}
              className={`${buttonBase} bg-[var(--va-brand)] text-[color:var(--va-text-on-brand)] hover:bg-[var(--va-brand-hover)]`}
            >
              + Add question
            </button>

            <button
              type="button"
              onClick={() => navigate("/quiz-manage")}
              className={`${buttonBase} border border-[color:var(--va-border-strong)] bg-[var(--va-bg-surface)] text-[color:var(--va-text-muted)] hover:bg-[var(--va-bg-surface-2)]`}
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => navigate(`/user/do-quiz/${quizId}`)}
              className={`${buttonBase} border border-[color:var(--va-brand)] bg-[var(--va-bg-surface)] text-[color:var(--va-brand-hover)] hover:bg-[var(--va-brand-soft)]`}
            >
              Preview quiz
            </button>

            <button
              type="button"
              onClick={handleSaveQuizInfo}
              disabled={saving}
              className={`${buttonBase} bg-[var(--va-success)] text-[color:var(--va-text-on-brand)] hover:bg-[var(--va-success-text)]`}
            >
              {saving ? (
                <>
                  <Spinner />
                  Saving...
                </>
              ) : (
                "Save quiz"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizBuilder;
