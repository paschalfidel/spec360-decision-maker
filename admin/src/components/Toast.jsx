import { useEffect } from "react";
import { CheckCircle2, XCircle, X } from "lucide-react";

export default function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  const isSuccess = type === "success";
  return (
    <div
      role="alert"
      aria-live="polite"
      className={`fixed bottom-6 right-6 z-[100] flex items-center gap-3 px-4 py-3
                  rounded-xl border shadow-2xl text-sm font-medium max-w-sm
                  animate-in slide-in-from-bottom-4 duration-300
                  ${isSuccess
                    ? "bg-[#13131a] border-green-500/30 text-green-300"
                    : "bg-[#13131a] border-red-500/30 text-red-300"}`}
    >
      {isSuccess
        ? <CheckCircle2 size={16} className="shrink-0 text-green-400" />
        : <XCircle size={16} className="shrink-0 text-red-400" />}
      <span className="flex-1">{message}</span>
      <button onClick={onClose} aria-label="Dismiss"
        className="shrink-0 text-gray-600 hover:text-gray-300 transition-colors">
        <X size={14} />
      </button>
    </div>
  );
}