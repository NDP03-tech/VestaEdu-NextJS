import React, { useEffect, useState } from "react";
import CalendarHeatmap from "react-calendar-heatmap";
import "react-calendar-heatmap/dist/styles.css";
import { subDays } from "date-fns";
import { motion } from "framer-motion";
import { TrendingUp, CalendarDays, Award, Zap, Activity } from "lucide-react";
import QuoteOfTheDay from "../../components/QuoteOfTheDay";
import AssignedQuizSection from "./AssignedQuizSection";
import config from "../../config";

const STAT_CARDS = [
  { key: "totalQuizzes", label: "Total Quizzes", icon: Award, suffix: "", background: "linear-gradient(135deg, #6366f1 0%, #7c3aed 100%)", shadow: "0 14px 30px rgba(99,102,241,.22)" },
  { key: "thisWeek", label: "This Week", icon: TrendingUp, suffix: "", background: "linear-gradient(135deg, #d946ef 0%, #f43f5e 100%)", shadow: "0 14px 30px rgba(244,63,94,.20)" },
  { key: "streak", label: "Current Streak", icon: Zap, suffix: "days", background: "linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%)", shadow: "0 14px 30px rgba(6,182,212,.20)" },
  { key: "bestDay", label: "Best Day", icon: CalendarDays, suffix: "quizzes", background: "linear-gradient(135deg, #10b981 0%, #14b8a6 100%)", shadow: "0 14px 30px rgba(16,185,129,.20)" },
];

const UserDashboard = () => {
  const [activityData, setActivityData] = useState([]);
  const [stats, setStats] = useState({ totalQuizzes: 0, thisWeek: 0, streak: 0, bestDay: 0 });

  const fetchQuizzesWithLatestAttempts = async (userId, token) => {
    const response = await fetch(`${config.API_URL}/api/${userId}/quizzes`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error("Unable to load quizzes");
    const quizzes = await response.json();

    return Promise.all(quizzes.map(async (quiz) => {
      const attemptResponse = await fetch(`${config.API_URL}/api/results/latest/${quiz.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!attemptResponse.ok) return { ...quiz, latestAttempt: null };
      return { ...quiz, latestAttempt: await attemptResponse.json() };
    }));
  };

  const convertToHeatmapData = (quizAttempts) => {
    const dateMap = {};
    quizAttempts.forEach(({ latestAttempt }) => {
      if (latestAttempt?.submittedAt) {
        const date = latestAttempt.submittedAt.split("T")[0];
        dateMap[date] = (dateMap[date] || 0) + 1;
      }
    });
    return Object.entries(dateMap).map(([date, count]) => ({ date, count }));
  };

  const calculateStats = (heatmapData) => {
    const total = heatmapData.reduce((sum, item) => sum + item.count, 0);
    const now = new Date();
    const weekAgo = subDays(now, 7);
    const thisWeek = heatmapData
      .filter(({ date }) => {
        const itemDate = new Date(date);
        return itemDate >= weekAgo && itemDate <= now;
      })
      .reduce((sum, item) => sum + item.count, 0);
    const bestDay = Math.max(...heatmapData.map((item) => item.count), 0);
    const activityDates = new Set(heatmapData.filter((item) => item.count > 0).map((item) => item.date));
    const cursor = new Date();
    let streak = 0;
    while (activityDates.has(cursor.toISOString().slice(0, 10))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return { totalQuizzes: total, thisWeek, streak, bestDay };
  };

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const token = localStorage.getItem("token");
        const user = JSON.parse(localStorage.getItem("user") || "null");
        if (!user?.id || !token) return;
        const combined = await fetchQuizzesWithLatestAttempts(user.id, token);
        const data = convertToHeatmapData(combined);
        if (active) {
          setActivityData(data);
          setStats(calculateStats(data));
        }
      } catch (error) {
        console.error("Error loading dashboard activity:", error);
      }
    };
    init();
    return () => { active = false; };
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f4f7fc]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[440px] bg-[radial-gradient(ellipse_at_15%_0%,rgba(99,102,241,0.13),transparent_55%),radial-gradient(ellipse_at_90%_5%,rgba(14,165,233,0.10),transparent_45%)]" />

      <main className="relative mx-auto w-full max-w-[1320px] px-4 py-8 sm:px-7 sm:py-10 lg:px-10">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-indigo-500">Your learning space</p>
            <h1 className="m-0 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Welcome back!</h1>
            <p className="mb-0 mt-2 text-sm text-slate-500 sm:text-base">Small steps every day lead to big achievements.</p>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-white bg-white/80 px-4 py-2 text-xs font-semibold text-slate-500 shadow-sm sm:inline-flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.12)]" />
            Learning dashboard
          </div>
        </div>

        <QuoteOfTheDay />

        <AssignedQuizSection />

        <section aria-label="Learning statistics" className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {STAT_CARDS.map(({ key, label, icon: Icon, suffix, background, shadow }, index) => (
            <motion.article
              key={key}
              initial={{ y: 18 }}
              animate={{ y: 0 }}
              transition={{ delay: index * 0.08, duration: 0.45 }}
              whileHover={{ y: -5, scale: 1.015 }}
              style={{ background, boxShadow: shadow }}
              className="group relative isolate overflow-hidden rounded-2xl p-5 text-white sm:p-6"
            >
              <div className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full border border-white/20 transition-transform duration-700 group-hover:scale-125" />
              <div className="pointer-events-none absolute -right-2 -top-4 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
              <div className="relative flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-white">{label}</span>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-white/20 text-white shadow-inner backdrop-blur-sm transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                  <Icon size={19} />
                </span>
              </div>
              <div className="relative mt-5 flex items-baseline gap-2">
                <strong className="text-3xl font-extrabold tracking-tight text-white sm:text-[2.15rem]">{stats[key]}</strong>
                {suffix && <span className="text-sm font-semibold text-white/90">{suffix}</span>}
              </div>
              <div className="relative mt-4 h-1 overflow-hidden rounded-full bg-white/25">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "68%" }}
                  transition={{ delay: 0.35 + index * 0.08, duration: 0.8 }}
                  className="h-full rounded-full bg-white/90"
                />
              </div>
            </motion.article>
          ))}
        </section>

        <motion.section
          initial={{ y: 20 }}
          animate={{ y: 0 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          className="overflow-hidden rounded-[26px] border border-slate-200/80 bg-white p-5 shadow-[0_16px_50px_rgba(31,50,90,0.07)] sm:p-7 lg:p-8"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-3">
              <span
                style={{ background: "linear-gradient(135deg, #6366f1 0%, #7c3aed 100%)" }}
                className="flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-lg"
              >
                <Activity size={21} />
              </span>
              <div>
                <h2 className="m-0 text-lg font-bold tracking-tight text-slate-900 sm:text-xl">Your activity</h2>
                <p className="m-0 mt-1 text-xs text-slate-500 sm:text-sm">A year of progress, one day at a time</p>
              </div>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600">Last 12 months</span>
          </div>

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
                tooltipDataAttrs={(value) =>
                  value?.date ? { "data-tip": `${value.date}: ${value.count || 0} quizzes completed` } : null
                }
                showWeekdayLabels
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <p className="m-0 text-xs font-medium text-slate-500">Keep showing up. Your consistency matters.</p>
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
      `}</style>
    </div>
  );
};

export default UserDashboard;
