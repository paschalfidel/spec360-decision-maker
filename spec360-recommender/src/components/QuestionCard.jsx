// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";

export default function QuestionCard({ question, options, onAnswer }) {
  // Use a 2-column grid when there are more than 4 options (e.g. budget)
  const useGrid = options.length > 4;

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="bg-[#1c1c1c] p-8 rounded-2xl shadow-lg w-full max-w-xl"
    >
      <h2 className="text-xl font-semibold mb-6">{question}</h2>

      <div className={useGrid ? "grid grid-cols-2 gap-3" : "space-y-3"}>
        {options.map((option, index) => (
          <button
            key={index}
            onClick={() => onAnswer(option)}
            className="w-full bg-gray-800 hover:bg-[#E50914] active:scale-95 transition-all duration-150 py-3 px-4 rounded-lg text-sm font-medium text-left"
          >
            {option}
          </button>
        ))}
      </div>
    </motion.div>
  );
}