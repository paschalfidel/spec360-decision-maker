import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Shield, Zap, SlidersHorizontal, RefreshCw } from "lucide-react";
import logo from "../assets/spec360-logo.PNG";

const stats = [
  { value: "459",  label: "Phones in catalog" },
  { value: "8",    label: "Budget tiers" },
  { value: "2",    label: "Top picks per result" },
  { value: "<2m",  label: "Quiz duration" },
];

const features = [
  {
    icon: SlidersHorizontal,
    title: "Precision Matching",
    body: "8 budget tiers, OS, style, camera count, storage, battery & condition — all scored together.",
  },
  {
    icon: Zap,
    title: "Always Current",
    body: "Live catalog of 459 phones — iPhone SE to Galaxy Fold — updated with current Naira prices.",
  },
  {
    icon: RefreshCw,
    title: "Randomised Results",
    body: "Results are drawn from the top-scoring pool so every session feels fresh and personalised.",
  },
  {
    icon: Shield,
    title: "No Bias",
    body: "Budget is a hard gate — no high-end phone can creep into a low-budget result.",
  },
];

const container = {
  hidden: {},
  show:   { transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show:   { opacity: 1,  y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

export default function Home() {
  const navigate = useNavigate();

  return (
    <main
      className="min-h-screen bg-[#0a0a0a] text-white flex flex-col items-center justify-center
                 text-center px-5 py-20 pt-24 relative overflow-hidden"
    >
      {/* Ambient glows */}
      <div aria-hidden className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[400px]
                                   bg-[#E50914]/6 rounded-full blur-[120px] pointer-events-none" />
      <div aria-hidden className="absolute bottom-0 right-0 w-[300px] h-[300px]
                                   bg-[#E50914]/4 rounded-full blur-[100px] pointer-events-none" />

      {/* Hero */}
      <motion.div
        variants={container} initial="hidden" animate="show"
        className="flex flex-col items-center"
      >
        {/* Logo */}
        <motion.div variants={item} className="mb-4">
          <img
            src={logo}
            alt="Spec360"
            className="h-20 w-20 object-contain drop-shadow-2xl"
          />
        </motion.div>

        {/* Pill badge */}
        <motion.div variants={item}
          className="mb-5 flex items-center gap-1.5 bg-[#E50914]/10 border border-[#E50914]/20
                     text-[#E50914] text-xs font-semibold px-3.5 py-1.5 rounded-full"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#E50914] animate-pulse" aria-hidden />
          Live catalog · 459 phones
        </motion.div>

        {/* Headline */}
        <motion.h1 variants={item}
          className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.1]"
        >
          Find Your<br />
          <span className="text-[#E50914]">Perfect Phone</span>
        </motion.h1>

        <motion.p variants={item}
          className="mt-4 text-gray-400 max-w-md text-base md:text-lg leading-relaxed"
        >
          Answer 9 quick questions. Get 2 phones matched precisely to your budget, lifestyle and preferences.
        </motion.p>

        {/* CTA */}
        <motion.button
          variants={item}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => navigate("/quiz")}
          aria-label="Start the phone recommendation quiz"
          className="mt-8 bg-[#E50914] hover:bg-[#c4070f] transition-colors px-8 py-4
                     rounded-full font-bold text-base shadow-lg shadow-[#E50914]/20
                     flex items-center gap-2 focus-visible:outline-none
                     focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2
                     focus-visible:ring-offset-[#0a0a0a]"
        >
          Start Decision Quiz
          <ChevronRight size={18} aria-hidden />
        </motion.button>

        <motion.p variants={item} className="mt-3 text-xs text-gray-600">
          No signup · No ads · Takes under 2 minutes
        </motion.p>
      </motion.div>

      {/* Stats row */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.5 }}
        className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-xl"
      >
        {stats.map(({ value, label }) => (
          <div key={label}
            className="bg-white/[0.03] border border-white/[0.06] rounded-xl px-4 py-3 text-center"
          >
            <p className="text-xl font-bold text-white">{value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </motion.div>

      {/* Feature cards */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.5 }}
        className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl text-left"
      >
        {features.map(({ icon: Icon, title, body }) => (
          <div key={title}
            className="bg-white/[0.02] border border-white/[0.05] rounded-xl p-4 flex gap-3"
          >
            <span className="shrink-0 bg-[#E50914]/10 border border-[#E50914]/15 p-2 rounded-lg h-fit">
              <Icon size={15} className="text-[#E50914]" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">{title}</p>
              <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{body}</p>
            </div>
          </div>
        ))}
      </motion.div>
    </main>
  );
}