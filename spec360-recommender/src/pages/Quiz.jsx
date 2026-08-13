import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { questions } from "../data/questions";
import QuestionCard from "../components/QuestionCard";
import ProgressBar from "../components/ProgessBar";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

// Skeleton loader that mirrors the QuestionCard shape
function QuizSkeleton() {
  return (
    <div
      role="status"
      aria-label="Finding your perfect match"
      className="w-full max-w-xl space-y-4"
    >
      <div className="skeleton h-6 w-2/3" />
      <div className="skeleton h-3 w-1/2" />
      <div className="mt-5 grid grid-cols-2 gap-2.5">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="skeleton h-14 rounded-xl" />
        ))}
      </div>
      <p className="text-center text-xs text-gray-500 pt-2 animate-pulse">
        Searching 459 phones for your perfect match…
      </p>
    </div>
  );
}

export default function Quiz() {
  const [step, setStep]         = useState(0);
  const [answers, setAnswers]   = useState({});
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const navigate                = useNavigate();

  const handleAnswer = async (answer) => {
    const updatedAnswers = { ...answers, [questions[step].id]: answer };
    setAnswers(updatedAnswers);

    if (step + 1 < questions.length) {
      setStep(step + 1);
      return;
    }

    // Last answer — call backend
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_URL}/api/recommend`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(updatedAnswers),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to get recommendation");

      navigate("/result", {
        state: {
          recommendations:    data.recommendations,
          answers:            updatedAnswers,
          noFoldableInBudget: data.noFoldableInBudget,
          cameraUnavailable:  data.cameraUnavailable,
          availableCameras:   data.availableCameras,
          recommendedMessage: data.recommendedMessage,
        },
      });
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const handleBack = () => { if (step > 0) setStep(step - 1); };
  const handleRetry = () => { setError(null); setLoading(false); };

  const current = questions[step];

  // ── Loading ──────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col
                      items-center justify-center px-5 pt-20 pb-10">
        <QuizSkeleton />
      </div>
    );
  }

  // ── Error ────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div
        role="alert"
        className="min-h-screen bg-[#0a0a0a] text-white flex flex-col items-center
                   justify-center gap-5 px-6 text-center pt-20"
      >
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-8 max-w-sm">
          <p className="text-2xl mb-2">😕</p>
          <p className="text-red-400 font-semibold mb-1">Something went wrong</p>
          <p className="text-gray-500 text-sm mb-5">{error}</p>
          <button
            onClick={handleRetry}
            className="bg-[#E50914] hover:bg-[#c4070f] px-6 py-3 rounded-lg
                       font-semibold text-sm transition-colors w-full"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ── Quiz ─────────────────────────────────────────────────────────────────
  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white flex flex-col
                     items-center justify-center px-4 pt-24 pb-12">
      <ProgressBar currentStep={step} totalSteps={questions.length} />

      <AnimatePresence mode="wait">
        <QuestionCard
          key={step}
          question={current.question}
          hint={current.hint}
          options={current.options}
          onAnswer={handleAnswer}
        />
      </AnimatePresence>

      {/* Back button */}
      {step > 0 && (
        <button
          onClick={handleBack}
          aria-label="Go back to previous question"
          className="mt-5 text-xs text-gray-600 hover:text-gray-300 transition-colors
                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]
                     rounded px-2 py-1"
        >
          ← Previous question
        </button>
      )}
    </main>
  );
}