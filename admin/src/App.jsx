import { useState, useCallback } from "react";
import { LayoutDashboard, Smartphone, LogOut, Menu, X } from "lucide-react";
import Login     from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Phones    from "./pages/Phones";
import Toast     from "./components/Toast";
import logo      from "./assets/spec360-logo.PNG";

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "phones",    label: "Phones",    icon: Smartphone },
];

export default function App() {
  const [authed,  setAuthed]  = useState(!!sessionStorage.getItem("adminToken"));
  const [page,    setPage]    = useState("dashboard");
  const [toast,   setToast]   = useState(null);
  const [sideOpen, setSide]   = useState(false);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type, key: Date.now() });
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem("adminToken");
    setAuthed(false);
  };

  if (!authed) return <Login onLogin={() => setAuthed(true)} />;

  return (
    <div className="min-h-screen bg-[#0c0c0e] flex">

      {/* ── Sidebar ── */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-56 bg-[#0f0f14] border-r border-white/[0.05]
        flex flex-col transition-transform duration-200
        ${sideOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-5 h-14 border-b border-white/[0.05] shrink-0">
          <img src={logo} alt="Spec360" className="h-8 w-8 object-contain" />
          <div>
            <p className="text-sm font-bold text-white leading-none">Spec360</p>
            <p className="text-[10px] text-gray-600 mt-0.5">Admin Panel</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Admin navigation">
          {NAV.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => { setPage(id); setSide(false); }}
              aria-current={page === id ? "page" : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
                          font-medium transition-colors text-left
                          ${page === id
                            ? "bg-[#E50914]/15 text-[#E50914] border border-[#E50914]/20"
                            : "text-gray-500 hover:text-gray-200 hover:bg-white/[0.04]"}`}>
              <Icon size={16} aria-hidden />
              {label}
            </button>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-white/[0.05] shrink-0">
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
                       text-gray-600 hover:text-red-400 hover:bg-red-500/[0.06] transition-colors">
            <LogOut size={15} aria-hidden /> Sign Out
          </button>
        </div>
      </aside>

      {/* Sidebar overlay (mobile) */}
      {sideOpen && (
        <div className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setSide(false)} aria-hidden />
      )}

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-14 flex items-center gap-3 px-5 border-b border-white/[0.05]
                           bg-[#0c0c0e]/90 backdrop-blur-sm shrink-0 sticky top-0 z-20">
          <button onClick={() => setSide(s => !s)} aria-label="Toggle menu"
            className="lg:hidden p-1.5 rounded-lg text-gray-500 hover:text-white
                       hover:bg-white/[0.05] transition-colors">
            {sideOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <h1 className="text-sm font-semibold text-gray-300 capitalize">{page}</h1>
        </header>

        {/* Page content */}
        <main className="flex-1 p-5 md:p-7 overflow-auto scrollbar-thin">
          {page === "dashboard" && <Dashboard />}
          {page === "phones"    && <Phones showToast={showToast} />}
        </main>
      </div>

      {/* Toast */}
      {toast && (
        <Toast
          key={toast.key}
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}