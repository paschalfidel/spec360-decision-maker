// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { CheckCircle, Star } from "lucide-react";

export default function ResultCard({ phone, badgeLabel = "Best Match" }) {
  if (!phone) return null;

  const isRunnerUp = badgeLabel === "Runner-Up";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={`p-8 rounded-2xl shadow-2xl w-full border ${
        isRunnerUp
          ? "bg-[#161616] border-gray-700"
          : "bg-[#1c1c1c] border-gray-600"
      }`}
    >
      {/* Badge */}
      <div className="flex items-center gap-2 mb-5">
        {isRunnerUp
          ? <Star size={18} className="text-yellow-500" />
          : <CheckCircle size={18} className="text-[#E50914]" />
        }
        <span className={`text-xs uppercase tracking-widest font-medium ${
          isRunnerUp ? "text-yellow-500" : "text-[#E50914]"
        }`}>
          {badgeLabel}
        </span>
      </div>

      {/* Phone Name */}
      <h2 className="text-2xl font-bold text-white leading-tight">{phone.name}</h2>

      {/* Divider */}
      <div className="my-4 h-px bg-gray-700" />

      {/* Description */}
      <p className="text-gray-400 text-sm leading-relaxed">{phone.description}</p>

      {/* Price */}
      <div className={`mt-5 inline-block px-4 py-2 rounded-lg border ${
        isRunnerUp
          ? "bg-yellow-500/10 border-yellow-500/30"
          : "bg-[#E50914]/10 border-[#E50914]/30"
      }`}>
        <span className={`font-semibold text-lg ${isRunnerUp ? "text-yellow-400" : "text-[#E50914]"}`}>
          {phone.price}
        </span>
      </div>

      {/* Tags */}
      {phone.tags && phone.tags.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {phone.tags.map((tag) => (
            <span key={tag} className="text-xs bg-gray-800 text-gray-300 px-3 py-1 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );
}