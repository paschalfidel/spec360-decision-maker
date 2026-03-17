// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Smartphone, Camera, Zap, Battery } from "lucide-react";

const features = [
  { icon: Smartphone, label: "Budget-aware recommendations" },
  { icon: Camera,     label: "Filter by camera count & quality" },
  { icon: Zap,        label: "iOS, Android & foldable options" },
  { icon: Battery,    label: "Battery, gaming & storage scoring" },
];

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white flex flex-col items-center justify-center text-center px-6 relative overflow-hidden pt-20">

      {/* Ambient glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#E50914]/5 rounded-full blur-3xl pointer-events-none" />

      {/* Icon */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="mb-6 bg-[#E50914]/10 border border-[#E50914]/20 p-4 rounded-2xl"
      >
        <Smartphone size={36} className="text-[#E50914]" />
      </motion.div>

      {/* Title */}
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5 }}
        className="text-4xl md:text-6xl font-bold tracking-tight"
      >
        Spec<span className="text-[#E50914]">360</span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="mt-3 text-gray-400 max-w-md text-lg"
      >
        Answer a few smart questions and we'll find the perfect phone for your budget and lifestyle.
      </motion.p>

      {/* Feature list */}
      <motion.ul
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="mt-8 space-y-3 text-left"
      >
        {features.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-3 text-sm text-gray-400">
            <span className="bg-[#E50914]/10 border border-[#E50914]/20 p-1.5 rounded-lg">
              <Icon size={14} className="text-[#E50914]" />
            </span>
            {label}
          </li>
        ))}
      </motion.ul>

      {/* CTA */}
      <motion.button
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => navigate("/quiz")}
        className="mt-10 bg-[#E50914] hover:bg-red-700 transition-colors px-10 py-4 rounded-full font-semibold text-lg shadow-lg shadow-red-900/30 flex items-center gap-2"
      >
        Start Decision
        <ChevronRight size={18} />
      </motion.button>

      <p className="mt-4 text-xs text-gray-600">Takes less than 2 minutes · 459 phones in catalog</p>
    </div>
  );
}