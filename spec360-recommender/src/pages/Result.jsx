import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, Info, RotateCcw, FolderX, Camera } from "lucide-react";
import ResultCard from "../components/ResultCard";

// ── Shared action buttons ─────────────────────────────────────────────────
function Actions({ navigate }) {
  return (
    <div className="mt-8 flex flex-wrap gap-3 justify-center">
      <button
        onClick={() => navigate("/quiz")}
        aria-label="Retake the quiz"
        className="flex items-center gap-2 bg-[#E50914] hover:bg-[#c4070f] transition-colors
                   px-6 py-3 rounded-xl font-semibold text-sm
                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <RotateCcw size={15} aria-hidden /> Retake Quiz
      </button>
      <button
        onClick={() => navigate("/")}
        aria-label="Return to homepage"
        className="flex items-center gap-2 bg-white/[0.05] hover:bg-white/[0.09] border
                   border-white/[0.07] transition-colors px-6 py-3 rounded-xl text-sm
                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]"
      >
        Home
      </button>
    </div>
  );
}

// ── Price disclaimer ──────────────────────────────────────────────────────
function Disclaimer() {
  return (
    <div
      role="note"
      className="flex items-start gap-2.5 mt-6 max-w-2xl w-full text-left
                 bg-white/[0.02] border border-white/[0.05] px-4 py-3.5 rounded-xl"
    >
      <Info size={15} className="text-gray-600 shrink-0 mt-0.5" aria-hidden />
      <p className="text-[11px] text-gray-500 leading-relaxed">
        <span className="text-gray-300 font-semibold">Prices are subject to change</span> based on
        the current USD/NGN exchange rate and market availability.
        Please confirm the latest price before making a purchase.
      </p>
    </div>
  );
}

// ── Map backend phone doc → ResultCard props ──────────────────────────────
const toCardProps = (phone) => ({
  name:  phone.name,
  price: `₦${Number(phone.price).toLocaleString("en-NG")}`,
  description: `${phone.brand} · ${phone.os} · ${phone.storage} · ${phone.condition}`,
  tags: [
    phone.os,
    phone.condition,
    phone.storage,
    `${phone.cameraCount} Camera${phone.cameraCount > 1 ? "s" : ""}`,
    phone.isFoldable ? "Foldable" : null,
  ].filter(Boolean),
  scores: {
    camera:      phone.cameraScore,
    battery:     phone.batteryScore,
    gaming:      phone.gamingScore,
    performance: phone.performanceScore,
  },
});

// ── Result page ───────────────────────────────────────────────────────────
export default function Result() {
  const { state } = useLocation();
  const navigate  = useNavigate();

  // No state — user landed here directly
  if (!state) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] flex flex-col items-center
                       justify-center text-white px-6 text-center pt-20">
        <p className="text-gray-400 mb-5">No results found. Please take the quiz first.</p>
        <button onClick={() => navigate("/quiz")}
          className="bg-[#E50914] px-6 py-3 rounded-xl font-semibold text-sm">
          Take the Quiz
        </button>
      </main>
    );
  }

  const {
    recommendations    = [],
    answers            = {},
    noFoldableInBudget = false,
    cameraUnavailable  = false,
    availableCameras   = "",
    recommendedMessage = "",
  } = state;

  // ── STATE 1: Foldable wanted but zero in budget ────────────────────────
  if (noFoldableInBudget) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] flex flex-col items-center
                       justify-center text-white px-6 text-center pt-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-[#141414] border border-orange-500/20 rounded-2xl p-10 max-w-md w-full"
          role="alert"
        >
          <span className="inline-flex bg-orange-500/10 border border-orange-500/20
                           p-4 rounded-2xl mb-5">
            <FolderX size={32} className="text-orange-400" aria-hidden />
          </span>
          <h1 className="text-xl font-bold mb-3">No Foldables in This Budget</h1>
          <p className="text-gray-400 text-sm leading-relaxed">
            There are currently no <strong className="text-white">foldable or flip</strong> phones
            in our catalog within your <strong className="text-white">{answers.budget}</strong> budget.
          </p>
          <p className="text-gray-600 text-xs mt-3">
            The most affordable foldable in our catalog starts at{" "}
            <span className="text-gray-400 font-medium">₦280,000</span>.
            Try increasing your budget or switching to a standard phone.
          </p>
          <Actions navigate={navigate} />
        </motion.div>
      </main>
    );
  }

  // ── STATE 2: No phones matched ─────────────────────────────────────────
  if (!recommendations.length) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] flex flex-col items-center
                       justify-center text-white px-6 text-center pt-20">
        <p className="text-gray-400 mb-2">No phones matched your criteria.</p>
        <p className="text-gray-600 text-xs mb-6">Try adjusting your preferences.</p>
        <Actions navigate={navigate} />
      </main>
    );
  }

  // ── STATE 3: Normal results ────────────────────────────────────────────
  const noOsPref   = !answers.os || answers.os === "No Preference";
  const isFoldable = answers.formFactor === "Foldable / Flip";

  const labels = isFoldable
    ? ["Top Foldable", "Runner-Up"]
    : noOsPref
      ? ["Apple Pick", "Samsung Pick"]
      : ["Best Match", "Runner-Up"];

  const heading = isFoldable
    ? "Best Foldables for You"
    : noOsPref
      ? "Your Top Picks"
      : "Your Best Matches";

  const subheading = isFoldable
    ? "The best foldable/flip phones within your budget."
    : noOsPref
      ? "One Apple and one Samsung within your budget range."
      : "Top 2 phones matched to your preferences and budget.";

  return (
    <main className="min-h-screen bg-[#0a0a0a] flex flex-col items-center
                     text-white px-5 py-12 pt-24 text-center">

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
        className="mb-7">
        <p className="text-[10px] text-gray-600 uppercase tracking-[0.2em] font-semibold mb-2">
          Spec360 Recommends
        </p>
        <h1 className="text-2xl md:text-3xl font-extrabold">{heading}</h1>
        <p className="text-gray-500 mt-1.5 text-sm max-w-md mx-auto">{subheading}</p>
      </motion.div>

      {/* Camera mismatch banner */}
      <AnimatePresence>
        {cameraUnavailable && (
          <motion.div
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            role="status"
            className="flex items-start gap-3 bg-amber-500/8 border border-amber-500/25
                       text-amber-300 text-xs px-4 py-3.5 rounded-xl max-w-2xl mb-5 text-left w-full"
          >
            <Camera size={15} className="shrink-0 mt-0.5 text-amber-400" aria-hidden />
            <div>
              <p className="font-semibold text-amber-200 mb-0.5">Camera setup adjusted</p>
              <p className="text-amber-400/80">{recommendedMessage}</p>
              <p className="text-amber-500/60 text-[11px] mt-1.5">
                Available in this tier: <span className="text-amber-300 font-medium">{availableCameras}</span>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* No-pref banner */}
      {noOsPref && !isFoldable && (
        <motion.div
          initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          role="note"
          className="flex items-start gap-3 bg-blue-500/8 border border-blue-500/20
                     text-blue-300 text-xs px-4 py-3.5 rounded-xl max-w-2xl mb-5 text-left w-full"
        >
          <Info size={15} className="shrink-0 mt-0.5" aria-hidden />
          <span>
            You chose <strong className="text-blue-200">No OS Preference</strong> — we've
            paired one iPhone and one Samsung within your budget.
          </span>
        </motion.div>
      )}

      {/* Result cards */}
      <div className="flex flex-col md:flex-row gap-4 w-full max-w-2xl justify-center items-stretch">
        {recommendations.map((phone, i) => (
          <motion.div
            key={phone._id ?? i}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.12, duration: 0.4, ease: "easeOut" }}
            className="flex-1"
          >
            <ResultCard phone={toCardProps(phone)} badgeLabel={labels[i] ?? "Match"} />
          </motion.div>
        ))}
      </div>

      <Disclaimer />
      <Actions navigate={navigate} />
    </main>
  );
}