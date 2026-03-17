import { useLocation, useNavigate } from "react-router-dom";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { AlertCircle, Info, RotateCcw, FolderX, Camera } from "lucide-react";
import ResultCard from "../components/ResultCard";

const ActionButtons = ({ navigate }) => (
  <div className="mt-8 flex gap-4 flex-wrap justify-center">
    <button onClick={() => navigate("/quiz")}
      className="flex items-center gap-2 bg-[#E50914] hover:bg-red-700 transition-colors px-6 py-3 rounded-lg font-semibold">
      <RotateCcw size={16} /> Retake Quiz
    </button>
    <button onClick={() => navigate("/")}
      className="bg-gray-800 hover:bg-gray-700 transition-colors px-6 py-3 rounded-lg text-sm">
      Go Home
    </button>
  </div>
);

export default function Result() {
  const { state } = useLocation();
  const navigate  = useNavigate();

  // ── No state at all ────────────────────────────────────────────────────
  if (!state) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex flex-col items-center justify-center text-white px-6 text-center pt-20">
        <p className="text-gray-400 mb-4">No results found. Please take the quiz first.</p>
        <button onClick={() => navigate("/quiz")} className="bg-[#E50914] px-6 py-3 rounded-lg font-semibold">
          Take the Quiz
        </button>
      </div>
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

  // ── STATE 1: User wanted foldable but ZERO exist in their budget ───────
  if (noFoldableInBudget) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex flex-col items-center justify-center text-white px-6 text-center pt-20">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-[#1c1c1c] border border-gray-700 rounded-2xl p-10 max-w-md w-full">
          <div className="flex justify-center mb-5">
            <span className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-2xl">
              <FolderX size={36} className="text-orange-400" />
            </span>
          </div>
          <h2 className="text-2xl font-bold mb-3">No Foldables in This Budget</h2>
          <p className="text-gray-400 leading-relaxed">
            There are currently no <span className="text-white font-medium">foldable or flip</span> phones
            available within your <span className="text-white font-medium">{answers.budget}</span> budget.
          </p>
          <p className="text-gray-500 text-sm mt-3">
            The cheapest foldable/flip phones in our catalog start from{" "}
            <span className="text-gray-300 font-medium">₦280,000</span>. Try increasing
            your budget or switch to a standard phone.
          </p>
          <ActionButtons navigate={navigate} />
        </motion.div>
      </div>
    );
  }

  // ── STATE 2: Foldable found, but requested camera count not in pool ─────
  // We still show the 2 best foldables + an informative banner
  const showCameraWarning = cameraUnavailable && recommendations.length > 0;

  // ── STATE 3: No phones at all (edge case) ──────────────────────────────
  if (!recommendations.length) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex flex-col items-center justify-center text-white px-6 text-center pt-20">
        <p className="text-gray-400 mb-2">No phones matched your criteria.</p>
        <p className="text-gray-500 text-sm mb-6">Try adjusting your preferences.</p>
        <ActionButtons navigate={navigate} />
      </div>
    );
  }

  // ── STATE 4: Normal result ─────────────────────────────────────────────
  const noOsPref    = !answers.os || answers.os === "No Preference";
  const isFoldable  = answers.formFactor === "Foldable / Flip";
  const formatPrice = (p) => `₦${Number(p).toLocaleString("en-NG")}`;

  const toCardProps = (phone) => ({
    name:  phone.name,
    price: formatPrice(phone.price),
    description: `${phone.brand} · ${phone.os} · ${phone.storage} · ${phone.condition}`,
    tags: [
      phone.os,
      phone.condition,
      phone.storage,
      `${phone.cameraCount} Camera${phone.cameraCount > 1 ? "s" : ""}`,
      phone.isFoldable ? "Foldable" : null,
      `Camera ${phone.cameraScore}/10`,
      `Battery ${phone.batteryScore}/10`,
      `Gaming ${phone.gamingScore}/10`,
    ].filter(Boolean),
  });

  const labels = isFoldable
    ? ["Top Foldable", "Runner-Up"]
    : noOsPref
      ? ["Apple Pick", "Samsung Pick"]
      : ["Best Match", "Runner-Up"];

  const subtitle = isFoldable
    ? "The best foldable/flip phones within your budget."
    : noOsPref
      ? "One Apple and one Samsung recommendation within your budget."
      : "The 2 best phones within your budget based on your preferences.";

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex flex-col items-center justify-center text-white px-6 py-12 text-center pt-24">

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }} className="mb-6">
        <p className="text-sm text-gray-500 uppercase tracking-widest mb-2">Spec360 Recommends</p>
        <h1 className="text-3xl md:text-4xl font-bold">
          {isFoldable ? "Best Foldables for You" : noOsPref ? "Your Top Picks" : "Your Best Matches"}
        </h1>
        <p className="text-gray-400 mt-2 text-sm max-w-md mx-auto">{subtitle}</p>
      </motion.div>

      {/* Camera unavailable banner — shown when camera count wasn't in foldable pool */}
      {showCameraWarning && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm px-4 py-4 rounded-xl max-w-2xl mb-6 text-left w-full">
          <Camera size={18} className="shrink-0 mt-0.5 text-amber-400" />
          <div>
            <p className="font-medium text-amber-200 mb-1">Camera setup adjusted</p>
            <p className="text-amber-300/80">{recommendedMessage}</p>
            <p className="text-amber-400/60 text-xs mt-2">
              Available camera setups in foldables for your budget:{" "}
              <span className="text-amber-300 font-medium">{availableCameras}</span>
            </p>
          </div>
        </motion.div>
      )}

      {/* No OS pref info banner */}
      {noOsPref && !isFoldable && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-start gap-3 bg-blue-500/10 border border-blue-500/20 text-blue-300 text-sm px-4 py-3 rounded-xl max-w-2xl mb-6 text-left w-full">
          <Info size={18} className="shrink-0 mt-0.5" />
          <span>
            Since you selected <span className="font-medium text-blue-200">No OS Preference</span>,
            we've shown you one iPhone and one Samsung within your budget range.
          </span>
        </motion.div>
      )}

      {/* Result cards */}
      <div className="flex flex-col md:flex-row gap-6 w-full max-w-2xl justify-center items-stretch">
        {recommendations.map((phone, index) => (
          <motion.div key={phone._id ?? index}
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.15, duration: 0.5 }}
            className="flex-1 w-full">
            <ResultCard phone={toCardProps(phone)} badgeLabel={labels[index] ?? "Match"} />
          </motion.div>
        ))}
      </div>

      {/* Price disclaimer */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
        className="flex items-start gap-2 mt-6 max-w-2xl text-left bg-gray-800/50 border border-gray-700 px-4 py-3 rounded-xl w-full">
        <Info size={16} className="text-gray-400 shrink-0 mt-0.5" />
        <p className="text-xs text-gray-400 leading-relaxed">
          <span className="text-gray-300 font-medium">Prices are subject to change</span> based on
          the current USD/NGN exchange rate and market availability. Please confirm pricing before purchase.
        </p>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
        <ActionButtons navigate={navigate} />
      </motion.div>
    </div>
  );
}