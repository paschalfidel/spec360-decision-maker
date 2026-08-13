import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Home } from "lucide-react";
import logo from "../assets/spec360-logo.PNG";

export default function Navbar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    <motion.header
      role="banner"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-5 py-2.5
                 bg-[#0a0a0a]/85 backdrop-blur-lg border-b border-white/[0.05]"
    >
      {/* Logo — always links home */}
      <button
        onClick={() => navigate("/")}
        aria-label="Spec360 — go to homepage"
        className="flex items-center gap-2 focus-visible:outline-none
                   focus-visible:ring-2 focus-visible:ring-[#E50914] rounded-lg px-1 py-0.5"
      >
        <img
          src={logo}
          alt="Spec360 logo"
          className="h-9 w-9 object-contain"
        />
        <span className="text-white font-bold text-base tracking-tight select-none">
          Spec360
        </span>
      </button>

      {/* Home button — only shown when not on homepage */}
      {!isHome && (
        <motion.button
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate("/")}
          aria-label="Return to homepage"
          className="flex items-center gap-1.5 text-xs font-medium text-gray-400 hover:text-white
                     bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.06]
                     px-3.5 py-2 rounded-lg transition-all duration-150
                     focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E50914]"
        >
          <Home size={13} aria-hidden="true" />
          Home
        </motion.button>
      )}
    </motion.header>
  );
}