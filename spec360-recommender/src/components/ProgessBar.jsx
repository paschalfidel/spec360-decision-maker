/**
 * ProgressBar — WCAG accessible, animated, shows step label
 */
export default function ProgressBar({ currentStep, totalSteps }) {
  const progress    = ((currentStep + 1) / totalSteps) * 100;
  const stepLabel   = `Step ${currentStep + 1} of ${totalSteps}`;

  return (
    <div
      className="w-full max-w-xl mb-6 px-1"
      role="progressbar"
      aria-valuenow={currentStep + 1}
      aria-valuemin={1}
      aria-valuemax={totalSteps}
      aria-label={stepLabel}
    >
      <div className="flex justify-between items-center text-xs text-gray-500 mb-2">
        <span>{stepLabel}</span>
        <span className="text-[#E50914] font-semibold">{Math.round(progress)}%</span>
      </div>

      {/* Track */}
      <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${progress}%`,
            background: "linear-gradient(90deg, #c4070f, #e50914, #ff2d37)",
          }}
        />
      </div>

      {/* Step dots */}
      <div className="flex justify-between mt-2.5 px-0.5">
        {Array.from({ length: totalSteps }).map((_, i) => (
          <div
            key={i}
            aria-hidden="true"
            className={[
              "w-1.5 h-1.5 rounded-full transition-all duration-300",
              i <= currentStep ? "bg-[#E50914]" : "bg-white/10",
            ].join(" ")}
          />
        ))}
      </div>
    </div>
  );
}