import React, { useEffect, useMemo, useState } from "react";
import CalendarHeatmap from "react-calendar-heatmap";
import "react-calendar-heatmap/dist/styles.css";
import { subDays } from "date-fns";
import { motion } from "framer-motion";
import { Activity, Award, BookOpen, CalendarDays, Flame, Sparkles, TrendingUp, Zap } from "lucide-react";
import QuoteOfTheDay from "../../components/QuoteOfTheDay";
import AssignedQuizSection from "./AssignedQuizSection";
import config from "../../config";
import { unwrapApiList } from "../../utils/apiResponse";

const INITIAL_STATS = { totalQuizzes: 0, thisWeek: 0, streak: 0, bestDay: 0 };

const STAT_CARDS = [
  { key: "totalQuizzes", label: "Total Quizzes", description: "Published quizzes assigned to you", icon: BookOpen, accent: "from-indigo-500 to-violet-600", iconTone: "bg-indigo-50 text-indigo-600" },
  { key: "thisWeek", label: "This Week", description: "Quiz submissions in the last 7 days", icon: TrendingUp, accent: "from-sky-500 to-cyan-500", iconTone: "bg-sky-50 text-sky-600" },
  { key: "streak", label: "Current Streak", description: "Consecutive days with quiz activity", icon: Flame, accent: "from-orange-500 to-rose-500", iconTone: "bg-orange-50 text-orange-600", suffix: "days" },
  { key: "bestDay", label: "Best Day", description: "Your highest number of submissions", icon: Award, accent: "from-emerald-500 to-teal-500", iconTone: "bg-emerald-50 text-emerald-600", suffix: "quizzes" },
];

const getDateKey = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const calculateStreak = (dates) => {
  const activeDates = new Set(dates);
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  if (!activeDates.has(getDateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (activeDates.has(getDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
};

const calculateActivityStats = (attempts) => {
  const counts = new Map();
  attempts.forEach((attempt) => {
    if (!attempt?.submittedAt) return;
    const date = getDateKey(attempt.submittedAt);
    if (date) counts.set(date, (counts.get(date) || 0) + 1);
  });
  const activityData = [...counts.entries()].map(([date, count]) => ({ date, count }));

  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - 6);
  const thisWeek = attempts.filter((attempt) => {
    if (!attempt?.submittedAt) return false;
    const date = new Date(attempt.submittedAt);
    return !Number.isNaN(date.getTime()) && date >= weekStart && date <= now;
  }).length;

  return {
    activityData,
    thisWeek,
    streak: calculateStreak(activityData.map((item) => item.date)),
    bestDay: Math.max(0, ...activityData.map((item) => item.count)),
  };
};

const UserDashboard = () => {
  const [activityData, setActivityData] = useState([]);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [loading, setLoading] = useState(true);
  const [statsError, setStatsError] = useState("");
  const [studentName, setStudentName] = useState("");

  const todayLabel = useMemo(() => new Intl.DateTimeFormat(undefined, {
    weekday: "long", month: "long", day: "numeric", year: "numeric",
  }).format(new Date()), []);

  useEffect(() => {
    const controller = new AbortController();
    const fetchJson = async (url, token) => {
      const response = await fetch(url, {
        credentials: "include",
        headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`Request failed (${response.status})`);
      return response.json();
    };

    const loadDashboard = async () => {
      try {
        setLoading(true);
        setStatsError("");
        const token = localStorage.getItem("token");
        const user = JSON.parse(localStorage.getItem("user") || "null");
        if (!token || !user?.id) throw new Error("Please sign in again to load your learning statistics.");

        setStudentName(user.firstName || user.first_name || user.name || user.fullName || "");

        // Total Quizzes must count assigned published quizzes, including those not attempted yet.
        const assignedResponse = await fetchJson(`${config.API_URL}/api/assigned-quizzes`, token);
        const assignedQuizzes = unwrapApiList(assignedResponse);
        const uniqueAssignedQuizzes = new Map(assignedQuizzes.map((quiz) => [String(quiz.id), quiz]));

        // This endpoint returns quizzes with prior result records. Unwrap the API envelope
        // and de-duplicate before retrieving each quiz's full attempt history.
        let attemptedQuizzes = [];
        try {
          const response = await fetchJson(`${config.API_URL}/api/${user.id}/quizzes`, token);
          attemptedQuizzes = unwrapApiList(response);
        } catch (error) {
          if (error.name === "AbortError") throw error;
          console.warn("Could not load previous quiz attempts:", error);
        }

        const uniqueAttemptedQuizzes = [...new Map(attemptedQuizzes.map((quiz) => [String(quiz.id), quiz])).values()];
        const attemptGroups = await Promise.all(uniqueAttemptedQuizzes.map(async (quiz) => {
          try {
            const response = await fetchJson(`${config.API_URL}/api/results/attempts/${quiz.id}`, token);
            return unwrapApiList(response);
          } catch (error) {
            if (error.name === "AbortError") throw error;
            console.warn(`Could not load attempts for quiz ${quiz.id}:`, error);
            return [];
          }
        }));

        if (controller.signal.aborted) return;
        const activity = calculateActivityStats(attemptGroups.flat());
        setActivityData(activity.activityData);
        setStats({
          totalQuizzes: uniqueAssignedQuizzes.size,
          thisWeek: activity.thisWeek,
          streak: activity.streak,
          bestDay: activity.bestDay,
        });
      } catch (error) {
        if (error.name !== "AbortError" && !controller.signal.aborted) {
          console.error("Error loading student dashboard:", error);
          setStatsError(error.message || "Unable to load learning statistics.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    loadDashboard();
    return () => controller.abort();
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f5f7fc]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_12%_0%,rgba(99,102,241,0.12),transparent_52%),radial-gradient(ellipse_at_92%_4%,rgba(14,165,233,0.10),transparent_42%)]" />
      <main className="relative mx-auto w-full max-w-[1320px] px-4 py-7 sm:px-7 sm:py-9 lg:px-10">
        <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-indigo-600 shadow-sm">
              <Sparkles size={13} /> Your learning space
            </div>
            <h1 className="m-0 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {studentName ? `Welcome back, ${studentName}!` : "Welcome back!"}
            </h1>
            <p className="mb-0 mt-2 text-sm text-slate-500 sm:text-base">
              Keep learning, keep growing. Every completed quiz moves you forward.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-white bg-white/85 px-4 py-3 text-sm font-medium text-slate-500 shadow-sm">
            <CalendarDays size={17} className="text-indigo-500" />
            <span>{todayLabel}</span>
          </div>
        </header>

        <QuoteOfTheDay />

        <section aria-labelledby="learning-overview-heading" className="mb-8">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="learning-overview-heading" className="m-0 text-lg font-bold tracking-tight text-slate-900">Learning overview</h2>
              <p className="m-0 mt-1 text-sm text-slate-500">A snapshot of your learning activity</p>
            </div>
            <span className="text-xs font-medium text-slate-400">Updates when you visit this page</span>
          </div>

          {statsError && (
            <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{statsError}</div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {STAT_CARDS.map(({ key, label, description, icon: Icon, accent, iconTone, suffix }, index) => (
              <motion.article
                key={key}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.07, duration: 0.35 }}
                whileHover={{ y: -3 }}
                className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_28px_rgba(31,50,90,0.055)] transition-shadow hover:shadow-[0_14px_36px_rgba(31,50,90,0.10)] sm:p-6"
              >
                <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent}`} />
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="m-0 text-sm font-semibold text-slate-500">{label}</p>
                    <div className="mt-3 flex items-baseline gap-2">
                      <strong className="text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                        {loading ? "—" : stats[key].toLocaleString()}
                      </strong>
                      {!loading && suffix && <span className="text-xs font-semibold text-slate-400">{suffix}</span>}
                    </div>
                  </div>
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconTone}`}><Icon size={20} /></span>
                </div>
                <p className="mb-0 mt-4 text-xs leading-relaxed text-slate-400">{description}</p>
              </motion.article>
            ))}
          </div>
        </section>

        <AssignedQuizSection />

        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
          aria-labelledby="activity-heading"
          className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_28px_rgba(31,50,90,0.055)] sm:p-7 lg:p-8"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Activity size={21} /></span>
              <div>
                <h2 id="activity-heading" className="m-0 text-lg font-bold tracking-tight text-slate-900 sm:text-xl">Learning activity</h2>
                <p className="m-0 mt-1 text-xs text-slate-500 sm:text-sm">Your quiz submissions over the last 12 months</p>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-500">
              <Zap size={12} className="mr-1 inline text-amber-500" /> Stay consistent
            </span>
          </div>

          {loading ? (
            <div className="flex h-36 items-center justify-center text-sm text-slate-400">Loading your activity...</div>
          ) : activityData.length === 0 ? (
            <div className="flex min-h-36 flex-col items-center justify-center rounded-xl bg-slate-50 px-5 py-8 text-center">
              <Activity size={28} className="mb-3 text-slate-300" />
              <p className="m-0 font-semibold text-slate-700">Your learning journey starts here</p>
              <p className="mb-0 mt-1 max-w-md text-sm text-slate-500">Complete and submit a quiz to see your activity appear on this calendar.</p>
            </div>
          ) : (
            <div className="overflow-x-auto pb-2">
              <div className="min-w-[760px]">
                <CalendarHeatmap
                  startDate={subDays(new Date(), 365)}
                  endDate={new Date()}
                  values={activityData}
                  classForValue={(value) => {
                    if (!value || value.count === 0) return "color-empty";
                    if (value.count >= 4) return "color-level-4";
                    if (value.count === 3) return "color-level-3";
                    if (value.count === 2) return "color-level-2";
                    return "color-level-1";
                  }}
                  tooltipDataAttrs={(value) => value?.date ? { "data-tip": `${value.date}: ${value.count || 0} quiz submissions` } : null}
                  showWeekdayLabels
                />
              </div>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <p className="m-0 text-xs font-medium text-slate-500">Every small step adds up. Keep your momentum going.</p>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span>Less</span>
              {["#eef2f7", "#bbf7d0", "#4ade80", "#16a34a", "#166534"].map((color) => (
                <span key={color} style={{ backgroundColor: color }} className="h-3 w-3 rounded-[4px] ring-1 ring-black/5" />
              ))}
              <span>More</span>
            </div>
          </div>
        </motion.section>
      </main>

      <style>{`
        .react-calendar-heatmap { width: 100%; }
        .react-calendar-heatmap text { fill: #94a3b8; font-size: 10px; }
        .react-calendar-heatmap .color-empty { fill: #eef2f7; }
        .react-calendar-heatmap .color-level-1 { fill: #bbf7d0; }
        .react-calendar-heatmap .color-level-2 { fill: #4ade80; }
        .react-calendar-heatmap .color-level-3 { fill: #16a34a; }
        .react-calendar-heatmap .color-level-4 { fill: #166534; }
        .react-calendar-heatmap rect { rx: 3px; ry: 3px; transition: stroke .18s ease, opacity .18s ease; }
        .react-calendar-heatmap rect:hover { stroke: #6366f1; stroke-width: 1.8px; opacity: .82; }
        @media (prefers-reduced-motion: reduce) { .react-calendar-heatmap rect { transition: none; } }
      `}</style>
    </div>
  );
};

export default UserDashboard;
