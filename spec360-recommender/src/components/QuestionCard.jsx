import { motion } from "framer-motion";

/**
 * QuestionCard
 * - Renders question + optional hint
 * - Each option can have { label, icon, description }
 * - Budget (8 options) → 2-col grid
 * - 4–5 options → 2-col grid
 * - 2–3 options → full-width stack
 * - Keyboard accessible: Enter / Space to select
 * - ARIA roles for screen readers
 */
export default function QuestionCard({ question, hint, options, onAnswer }) {
  const count  = options.length;
  const useGrid = count >= 4;

  // Normalise: options can be strings (legacy) or { label, icon, description }
  const normalised = options.map(o =>
    typeof o === "string" ? { label: o, icon: null, description: null } : o
  );

  return (
    <motion.div
      role="group"
      aria-label={question}
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="bg-[#141414] border border-white/5 p-6 md:p-8 rounded-2xl shadow-2xl w-full max-w-xl"
    >
      {/* Question */}
      <h2 className="text-lg md:text-xl font-semibold text-white leading-snug">
        {question}
      </h2>

      {/* Hint */}
      {hint && (
        <p className="mt-1.5 text-xs text-gray-500 leading-relaxed">{hint}</p>
      )}

      <div
        className={[
          "mt-5",
          useGrid
            ? "grid grid-cols-2 gap-2.5"
            : "flex flex-col gap-2.5",
        ].join(" ")}
      >
        {normalised.map((option, index) => (
          <motion.button
            key={option.label}
            onClick={() => onAnswer(option.label)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            aria-label={option.label}
            className={[
              "group relative w-full text-left rounded-xl border transition-all duration-150",
              "bg-white/[0.03] border-white/[0.06]",
              "hover:bg-[#E50914]/10 hover:border-[#E50914]/40",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]",
              option.description ? "p-3.5" : "px-4 py-3.5",
            ].join(" ")}
          >
            <div className="flex items-center gap-2.5">
              {option.icon && (
                <span className="text-base shrink-0 select-none" aria-hidden="true">
                  {option.icon}
                </span>
              )}
              <span className="text-sm font-medium text-gray-200 group-hover:text-white transition-colors">
                {option.label}
              </span>
            </div>
            {option.description && (
              <p className="mt-1 ml-[calc(1rem+10px)] text-xs text-gray-500 group-hover:text-gray-400 transition-colors leading-relaxed">
                {option.description}
              </p>
            )}

            {/* Red accent bar on hover */}
            <span
              aria-hidden="true"
              className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full bg-[#E50914] opacity-0 group-hover:opacity-100 transition-opacity"
            />
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}