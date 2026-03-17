import { useNavigate, useLocation } from "react-router-dom";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { Home, Smartphone } from "lucide-react";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === "/";

  return (
    <motion.nav
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-[#0f0f0f]/80 backdrop-blur-md border-b border-gray-800/50"
    >
      {/* Logo */}
      <button
        onClick={() => navigate("/")}
        className="flex items-center gap-2 text-white font-bold text-lg tracking-tight"
      >
        <Smartphone size={20} className="text-[#E50914]" />
        Spec<span className="text-[#E50914]">360</span>
      </button>

      {/* Home button — hidden on home page */}
      {!isHome && (
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg"
        >
          <Home size={15} />
          Home
        </button>
      )}
    </motion.nav>
  );
}