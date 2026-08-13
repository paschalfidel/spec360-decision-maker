import { useEffect, useState } from "react";
import { Smartphone, Eye, EyeOff, TrendingUp, Database } from "lucide-react";
import { fetchStats } from "../lib/api";

const fmt = (n) => `₦${Number(n).toLocaleString("en-NG")}`;

function StatCard({ label, value, sub, icon: Icon, accent = false }) {
  return (
    <div className={`bg-[#13131a] border rounded-xl p-5
                     ${accent ? "border-[#E50914]/25" : "border-white/[0.06]"}`}>
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{label}</p>
        <span className={`p-1.5 rounded-lg ${accent ? "bg-[#E50914]/10" : "bg-white/[0.04]"}`}>
          <Icon size={14} className={accent ? "text-[#E50914]" : "text-gray-500"} />
        </span>
      </div>
      <p className="text-2xl font-extrabold text-white">{value}</p>
      {sub && <p className="text-xs text-gray-600 mt-1">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    fetchStats()
      .then(setStats)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="skeleton h-28 rounded-xl" />
      ))}
    </div>
  );

  if (error) return (
    <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm
                    rounded-xl p-5">
      Failed to load stats: {error}
    </div>
  );

  const { total, available, unavailable, totalDecisions,
          byBrand, byOs, priceStats, byCondition } = stats;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-0.5">Catalog overview and activity summary</p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Phones"   value={total}         icon={Smartphone}  accent />
        <StatCard label="Available"      value={available}     icon={Eye}         sub={`${unavailable} hidden`} />
        <StatCard label="Decisions Made" value={totalDecisions} icon={TrendingUp} />
        <StatCard label="Price Range"
          value={fmt(priceStats.min)}
          sub={`up to ${fmt(priceStats.max)}`}
          icon={Database} />
      </div>

      {/* Brand + OS + Condition breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* By brand */}
        <div className="bg-[#13131a] border border-white/[0.06] rounded-xl p-5">
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-4">By Brand</p>
          <div className="space-y-3">
            {byBrand.map(({ _id, count }) => (
              <div key={_id}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-300">{_id}</span>
                  <span className="text-gray-500 font-medium">{count}</span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-1.5">
                  <div className="h-full bg-[#E50914] rounded-full"
                    style={{ width: `${(count / total) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* By OS */}
        <div className="bg-[#13131a] border border-white/[0.06] rounded-xl p-5">
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-4">By OS</p>
          <div className="space-y-3">
            {byOs.map(({ _id, count }) => (
              <div key={_id}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-300">{_id}</span>
                  <span className="text-gray-500 font-medium">{count}</span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-1.5">
                  <div className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${(count / total) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* By Condition */}
        <div className="bg-[#13131a] border border-white/[0.06] rounded-xl p-5">
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-4">By Condition</p>
          <div className="space-y-2.5">
            {byCondition.map(({ _id, count }) => (
              <div key={_id} className="flex justify-between text-sm">
                <span className="text-gray-400 truncate max-w-[65%]">{_id}</span>
                <span className="text-gray-500 font-medium shrink-0">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Avg price */}
      <div className="bg-[#13131a] border border-white/[0.06] rounded-xl p-5">
        <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-2">Average Price</p>
        <p className="text-3xl font-extrabold text-white">{fmt(Math.round(priceStats.avg))}</p>
        <p className="text-xs text-gray-600 mt-1">across {total} phones in the catalog</p>
      </div>
    </div>
  );
}