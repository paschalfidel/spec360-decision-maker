import { motion } from "framer-motion";
import { CheckCircle, Star } from "lucide-react";

/**
 * ResultCard
 * - Dual variant: "Best Match" (red) / "Runner-Up" (gold)
 * - Score bars for Camera, Battery, Gaming, Performance
 * - Accessible: role=article, aria-label
 */
function ScoreBar({ label, value, color = "bg-[#E50914]" }) {
  const pct = Math.round((value / 10) * 100);
  return (
    <div>
      <div className="flex justify-between text-xs text-gray-500 mb-1">
        <span>{label}</span>
        <span className="text-gray-400 font-medium">{value}/10</span>
      </div>
      <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          aria-hidden
        />
      </div>
    </div>
  );
}

export default function ResultCard({ phone, badgeLabel = "Best Match" }) {
  if (!phone) return null;
  const isRunnerUp = badgeLabel === "Runner-Up" || badgeLabel === "Samsung Pick";
  const isPrimary  = !isRunnerUp;

  const accentClass  = isPrimary ? "text-[#E50914]"   : "text-yellow-400";
  const borderClass  = isPrimary ? "border-[#E50914]/20" : "border-yellow-500/15";
  const bgClass      = isPrimary ? "bg-[#141414]"     : "bg-[#111]";
  const badgeBg      = isPrimary ? "bg-[#E50914]/10 border-[#E50914]/20" : "bg-yellow-500/10 border-yellow-500/20";
  const barColor     = isPrimary ? "bg-[#E50914]"     : "bg-yellow-400";

  return (
    <article
      aria-label={`${badgeLabel}: ${phone.name}`}
      className={`h-full flex flex-col p-6 rounded-2xl border ${bgClass} ${borderClass} shadow-xl`}
    >
      {/* Badge */}
      <div className={`self-start flex items-center gap-1.5 text-xs font-semibold uppercase
                       tracking-widest px-2.5 py-1 rounded-full border mb-4 ${badgeBg} ${accentClass}`}>
        {isPrimary
          ? <CheckCircle size={12} aria-hidden />
          : <Star size={12} aria-hidden />
        }
        {badgeLabel}
      </div>

      {/* Name */}
      <h2 className="text-xl font-bold text-white leading-tight">{phone.name}</h2>

      {/* Meta chips */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {phone.tags?.map(tag => (
          <span key={tag}
            className="text-[10px] font-medium bg-white/[0.05] border border-white/[0.07]
                       text-gray-400 px-2.5 py-0.5 rounded-full"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Price */}
      <div className={`mt-4 self-start px-4 py-2 rounded-xl border ${badgeBg}`}>
        <p className={`text-lg font-bold ${accentClass}`}>{phone.price}</p>
      </div>

      {/* Score bars */}
      {phone.scores && (
        <div className="mt-5 space-y-2.5">
          <p className="text-[10px] text-gray-600 uppercase tracking-widest font-semibold mb-1">
            Performance Scores
          </p>
          <ScoreBar label="Camera"      value={phone.scores.camera}      color={barColor} />
          <ScoreBar label="Battery"     value={phone.scores.battery}     color={barColor} />
          <ScoreBar label="Gaming"      value={phone.scores.gaming}      color={barColor} />
          <ScoreBar label="Performance" value={phone.scores.performance} color={barColor} />
        </div>
      )}

      {/* Description */}
      <p className="mt-4 text-xs text-gray-500 leading-relaxed">{phone.description}</p>
    </article>
  );
}