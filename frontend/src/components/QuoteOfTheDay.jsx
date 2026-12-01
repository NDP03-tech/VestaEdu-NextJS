import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { Sparkles, UserRound } from "lucide-react";
import quotes from "../data/quotesData";

const QuoteOfTheDay = () => {
  const selectedQuote = useMemo(() => {
    if (!quotes?.length) return null;
    const start = new Date(new Date().getFullYear(), 0, 0);
    const today = new Date();
    const dayOfYear = Math.floor((today - start) / 86400000);
    return quotes[dayOfYear % quotes.length];
  }, []);

  if (!selectedQuote) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="quote-shell relative mx-auto mb-9 w-full max-w-5xl px-0 sm:px-2"
      aria-label="Quote of the day"
    >
      <style>{`
        @keyframes quote-orbit {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(18px, -12px, 0) scale(1.08); }
        }
        @keyframes quote-shine {
          0% { transform: translateX(-130%) skewX(-18deg); }
          55%, 100% { transform: translateX(230%) skewX(-18deg); }
        }
        .quote-orb { animation: quote-orbit 9s ease-in-out infinite; }
        .quote-shine { animation: quote-shine 7s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .quote-orb, .quote-shine { animation: none; }
        }
      `}</style>

      <div className="relative isolate overflow-hidden rounded-[28px] border border-white/15 bg-[#101a33] px-6 py-10 text-center shadow-[0_24px_70px_rgba(25,42,82,0.22)] sm:px-12 sm:py-12 lg:px-20">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_15%_10%,rgba(78,115,255,0.28),transparent_34%),radial-gradient(circle_at_88%_90%,rgba(143,91,255,0.22),transparent_35%)]" />
        <div className="quote-orb pointer-events-none absolute -right-16 -top-24 -z-10 h-64 w-64 rounded-full bg-blue-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-16 -z-10 h-64 w-64 rounded-full bg-violet-400/15 blur-3xl" />
        <div className="quote-shine pointer-events-none absolute inset-y-0 left-0 z-0 w-1/3 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent" />

        <motion.div
          initial={{ opacity: 0, scale: 0.7, rotate: -12 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ delay: 0.2, duration: 0.65, type: "spring" }}
          className="absolute left-5 top-2 select-none font-serif text-7xl leading-none text-white/[0.09] sm:left-9 sm:top-4 sm:text-9xl"
          aria-hidden="true"
        >
          “
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.7, rotate: 12 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ delay: 0.35, duration: 0.65, type: "spring" }}
          className="absolute bottom-0 right-5 select-none rotate-180 font-serif text-7xl leading-none text-white/[0.09] sm:right-9 sm:text-9xl"
          aria-hidden="true"
        >
          “
        </motion.div>

        <div className="relative z-10 mx-auto max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200/20 bg-blue-300/[0.08] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.24em] text-blue-200 sm:text-xs"
          >
            <Sparkles size={14} className="text-sky-300" />
            A little inspiration for today
          </motion.div>

          <motion.blockquote
            key={selectedQuote.text}
            initial={{ opacity: 0, y: 14, filter: "blur(5px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.35, duration: 0.75 }}
            className="m-0"
          >
            <p className="font-serif text-[clamp(1.35rem,3.2vw,2.65rem)] font-medium italic leading-[1.35] tracking-[-0.025em] text-white [text-wrap:balance]">
              “{selectedQuote.text}”
            </p>
          </motion.blockquote>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.5 }}
            className="mt-7 flex justify-center"
          >
            <span className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/[0.08] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-black/10 backdrop-blur-md transition duration-300 hover:-translate-y-0.5 hover:border-blue-200/50 hover:bg-white/[0.13]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-300/15 text-blue-200">
                <UserRound size={14} />
              </span>
              {selectedQuote.author}
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scaleX: 0.4 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ delay: 0.85, duration: 0.6 }}
            className="mx-auto mt-8 h-px w-24 origin-center bg-gradient-to-r from-transparent via-blue-200/60 to-transparent"
          />
        </div>
      </div>
    </motion.section>
  );
};

export default QuoteOfTheDay;
