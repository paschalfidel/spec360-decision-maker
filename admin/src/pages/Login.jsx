import { useState } from "react";
import { Eye, EyeOff, Loader2, Shield } from "lucide-react";
import { login } from "../lib/api";

export default function Login({ onLogin }) {
  const [password, setPassword] = useState("");
  const [show,     setShow]     = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password) return setError("Password is required");
    setLoading(true);
    setError("");
    try {
      const { token } = await login(password);
      sessionStorage.setItem("adminToken", token);
      onLogin();
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0c0c0e] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Logo area */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl
                          bg-[#E50914]/10 border border-[#E50914]/20 mb-4">
            <Shield size={26} className="text-[#E50914]" />
          </div>
          <h1 className="text-2xl font-extrabold text-white">Spec360 Admin</h1>
          <p className="text-gray-500 text-sm mt-1">Enter your password to continue</p>
        </div>

        <form onSubmit={handleSubmit}
          className="bg-[#13131a] border border-white/[0.07] rounded-2xl p-7 space-y-4 shadow-2xl">
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">
              Admin Password
            </label>
            <div className="relative">
              <input
                type={show ? "text" : "password"}
                value={password}
                onChange={e => { setPassword(e.target.value); setError(""); }}
                placeholder="Enter password"
                autoComplete="current-password"
                className={`w-full bg-[#0c0c0e] border text-white text-sm rounded-lg
                           px-3 py-2.5 pr-10 focus:outline-none transition-colors
                           ${error ? "border-red-500/60" : "border-white/[0.08] focus:border-[#E50914]/60"}`}
              />
              <button type="button" onClick={() => setShow(s => !s)}
                aria-label={show ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600
                           hover:text-gray-300 transition-colors">
                {show ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {error && <p className="text-red-400 text-xs mt-1.5">{error}</p>}
          </div>

          <button type="submit" disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-[#E50914]
                       hover:bg-[#c4070f] disabled:opacity-50 transition-colors
                       py-2.5 rounded-lg font-semibold text-sm text-white">
            {loading && <Loader2 size={15} className="animate-spin" />}
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}