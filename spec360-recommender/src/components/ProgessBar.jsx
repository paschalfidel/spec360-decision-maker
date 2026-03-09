export default function ProgressBar({ currentStep, totalSteps }) {
  const progress = ((currentStep + 1) / totalSteps) * 100;

  return (
    <div className="w-full max-w-xl mb-6">
      <div className="flex justify-between text-sm text-gray-400 mb-2">
        <span>Step {currentStep + 1}</span>
        <span>{totalSteps}</span>
      </div>

      <div className="w-full bg-gray-800 rounded-full h-2">
        <div
          className="bg-[#E50914] h-2 rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}