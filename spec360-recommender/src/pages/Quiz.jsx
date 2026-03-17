import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { questions } from "../data/questions";
import QuestionCard from "../components/QuestionCard";
import ProgressBar from "../components/ProgessBar";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function Quiz() {
  const [step, setStep]       = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const navigate = useNavigate();

  const handleAnswer = async (answer) => {
    const updatedAnswers = { ...answers, [questions[step].id]: answer };
    setAnswers(updatedAnswers);

    if (step + 1 < questions.length) {
      setStep(step + 1);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_URL}/api/recommend`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(updatedAnswers),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to get recommendation");
      }

      const data = await res.json();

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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] text-white flex flex-col items-center justify-center gap-4 pt-20">
        <div className="w-10 h-10 border-4 border-gray-700 border-t-[#E50914] rounded-full animate-spin" />
        <p className="text-gray-400 text-sm">Searching 459 phones for your perfect match…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] text-white flex flex-col items-center justify-center gap-4 px-6 text-center pt-20">
        <p className="text-red-400 font-semibold">{error}</p>
        <button onClick={() => { setError(null); setLoading(false); }}
          className="bg-[#E50914] px-6 py-3 rounded-lg font-semibold">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white flex flex-col items-center justify-center px-4 py-10 pt-24">
      <ProgressBar currentStep={step} totalSteps={questions.length} />

      <AnimatePresence mode="wait">
        <QuestionCard
          key={step}
          question={questions[step].question}
          options={questions[step].options}
          onAnswer={handleAnswer}
        />
      </AnimatePresence>

      {step > 0 && (
        <button onClick={handleBack}
          className="mt-4 text-sm text-gray-500 hover:text-gray-300 transition-colors">
          ← Back
        </button>
      )}
    </div>
  );
}