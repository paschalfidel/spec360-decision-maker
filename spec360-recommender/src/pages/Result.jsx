import { useLocation, useNavigate } from "react-router-dom";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { AlertCircle, Info } from "lucide-react";
import ResultCard from "../components/ResultCard";

export default function Result() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state || !state.recommendations) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex flex-col items-center justify-center text-white px-6 text-center">
        <p className="text-gray-400 mb-4">No results found. Please take the quiz first.</p>
        <button onClick={() => navigate("/")} className="bg-[#E50914] px-6 py-3 rounded-lg font-semibold">
          Go Home
        </button>
      </div>
    );
  }

  const { recommendations, answers } = state;
  const belowBudget = answers?.budget === "Below ₦300k";

  const formatPrice = (price) => `₦${Number(price).toLocaleString("en-NG")}`;

  const toCardProps = (phone) => ({
    name: phone.name,
    price: formatPrice(phone.price),
    description: `${phone.brand} · ${phone.os} · ${phone.storage} · ${phone.condition}`,
    tags: [
      phone.os,
      phone.condition,
      phone.storage,
      `Camera ${phone.cameraScore}/10`,
      `Battery ${phone.batteryScore}/10`,
    ].filter(Boolean),
  });

  const labels = ["Best Match", "Runner-Up"];

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex flex-col items-center justify-center text-white px-6 py-12 text-center">

      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mb-8">
        <p className="text-sm text-gray-500 uppercase tracking-widest mb-2">Spec360 Recommends</p>
        <h1 className="text-3xl md:text-4xl font-bold">Your Top Picks</h1>
        <p className="text-gray-400 mt-2 text-sm max-w-sm mx-auto">
          Here are the 2 best phones within your budget based on your answers.
        </p>
      </motion.div>

      {belowBudget && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="flex items-start gap-3 bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-sm px-4 py-3 rounded-xl max-w-2xl mb-6 text-left"
        >
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <span>
            Showing the most affordable options available. Contact us to see all phones below ₦300k.
          </span>
        </motion.div>
      )}

      <div className="flex flex-col md:flex-row gap-6 w-full max-w-2xl justify-center items-start">
        {recommendations.map((phone, index) => (
          <motion.div key={phone._id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.15, duration: 0.5 }} className="flex-1 w-full"
          >
            <ResultCard phone={toCardProps(phone)} badgeLabel={labels[index]} />
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
        className="flex items-start gap-2 mt-6 max-w-2xl text-left bg-gray-800/50 border border-gray-700 px-4 py-3 rounded-xl w-full"
      >
        <Info size={16} className="text-gray-400 shrink-0 mt-0.5" />
        <p className="text-xs text-gray-400 leading-relaxed">
          <span className="text-gray-300 font-medium">Prices are subject to change</span> based on
          the current USD/NGN exchange rate and market availability. Please confirm the latest pricing before purchase.
        </p>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
        className="mt-8 flex gap-4 flex-wrap justify-center"
      >
        <button onClick={() => navigate("/quiz")} className="bg-[#E50914] hover:bg-red-700 transition-colors px-6 py-3 rounded-lg font-semibold">
          Retake Quiz
        </button>
        <button onClick={() => navigate("/")} className="bg-gray-800 hover:bg-gray-700 transition-colors px-6 py-3 rounded-lg">
          Go Home
        </button>
      </motion.div>
    </div>
  );
}