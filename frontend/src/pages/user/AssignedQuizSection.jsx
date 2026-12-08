import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Clock3, PlayCircle } from "lucide-react";
import { Spin, Alert } from "antd";
import config from "../../config";
import { unwrapApiList } from "../../utils/apiResponse";

const AssignedQuizSection = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const loadAssignedQuizzes = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");
        const headers = { Accept: "application/json" };
        if (token && token !== "null" && token !== "undefined") {
          headers.Authorization = `Bearer ${token}`;
        }

        const response = await fetch(`${config.API_URL}/api/assigned-quizzes`, {
          credentials: "include",
          headers,
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Unable to load assigned quizzes (${response.status})`);
        }

        const data = unwrapApiList(await response.json());
        if (!controller.signal.aborted) setQuizzes(data);
      } catch (err) {
        if (err.name !== "AbortError" && !controller.signal.aborted) {
          console.error("Error loading assigned quizzes:", err);
          setError("We couldn't load your assigned quizzes. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadAssignedQuizzes();
    return () => controller.abort();
  }, []);

  return (
    <section aria-labelledby="assigned-quizzes-heading" className="mb-8 overflow-hidden rounded-[26px] border border-indigo-100 bg-white shadow-[0_16px_50px_rgba(31,50,90,0.07)]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-7">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20">
            <BookOpen size={21} />
          </span>
          <div>
            <h2 id="assigned-quizzes-heading" className="m-0 text-lg font-bold text-slate-900 sm:text-xl">Assigned quizzes</h2>
            <p className="m-0 mt-1 text-sm text-slate-500">Quizzes your teachers assigned to your classes</p>
          </div>
        </div>
        <Link to="/user/quizzes" className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-indigo-600 no-underline transition hover:bg-indigo-50">
          View all <ArrowRight size={16} />
        </Link>
      </div>

      <div className="p-5 sm:p-7">
        {loading ? (
          <div className="flex min-h-28 items-center justify-center"><Spin tip="Loading assigned quizzes..." /></div>
        ) : error ? (
          <Alert type="error" showIcon message={error} />
        ) : quizzes.length === 0 ? (
          <div className="rounded-2xl bg-slate-50 px-5 py-8 text-center">
            <BookOpen className="mx-auto mb-3 text-slate-400" size={30} />
            <p className="m-0 font-semibold text-slate-700">No quizzes assigned yet</p>
            <p className="mb-0 mt-1 text-sm text-slate-500">When your teacher assigns a quiz to your class, it will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {quizzes.slice(0, 4).map((quiz) => (
              <article key={quiz.id} className="flex min-w-0 items-center justify-between gap-4 rounded-2xl border border-slate-200 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/40">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Clock3 size={18} /></span>
                  <div className="min-w-0">
                    <h3 className="m-0 truncate text-sm font-bold text-slate-800">{quiz.title || quiz.name || "Untitled quiz"}</h3>
                    <p className="m-0 mt-1 text-xs text-slate-500">Assigned quiz</p>
                  </div>
                </div>
                <Link to={`/user/do-quiz/${quiz.id}`} className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white no-underline transition hover:bg-indigo-700">
                  Start <PlayCircle size={15} />
                </Link>
              </article>
            ))}
          </div>
        )}
        {!loading && !error && quizzes.length > 4 && (
          <p className="mb-0 mt-4 text-center text-sm text-slate-500">Showing 4 of {quizzes.length} assigned quizzes. <Link to="/user/quizzes" className="font-semibold text-indigo-600">See all</Link>.</p>
        )}
      </div>
    </section>
  );
};

export default AssignedQuizSection;
