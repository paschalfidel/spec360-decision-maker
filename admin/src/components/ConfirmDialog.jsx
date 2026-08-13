import { AlertTriangle, Loader2 } from "lucide-react";

export default function ConfirmDialog({ title, message, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="alertdialog" aria-modal="true">
      <div className="bg-[#13131a] border border-red-500/20 rounded-2xl p-6 max-w-sm w-full shadow-2xl">
        <div className="flex items-start gap-3 mb-4">
          <span className="bg-red-500/10 p-2 rounded-lg shrink-0">
            <AlertTriangle size={20} className="text-red-400" />
          </span>
          <div>
            <h3 className="font-bold text-white">{title}</h3>
            <p className="text-sm text-gray-400 mt-1 leading-relaxed">{message}</p>
          </div>
        </div>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel} disabled={loading}
            className="px-4 py-2 text-sm text-gray-400 hover:text-white bg-white/[0.04]
                       hover:bg-white/[0.08] rounded-lg transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm} disabled={loading}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white
                       bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50">
            {loading && <Loader2 size={13} className="animate-spin" />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}