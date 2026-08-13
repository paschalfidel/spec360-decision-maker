import { useState, useEffect, useCallback } from "react";
import {
  Plus, Search, Filter, Pencil, Trash2, Eye, EyeOff,
  Loader2, ChevronLeft, ChevronRight, RefreshCw, X
} from "lucide-react";
import {
  fetchPhones, createPhone, updatePhone, deletePhone, togglePhone
} from "../lib/api";
import PhoneModal   from "../components/PhoneModal";
import ConfirmDialog from "../components/ConfirmDialog";
import Toast         from "../components/Toast";

const fmt  = (n) => `₦${Number(n).toLocaleString("en-NG")}`;
const COND_COLORS = {
  "Brand New":    "bg-green-500/15 text-green-400",
  "UK Used":      "bg-blue-500/15  text-blue-400",
  "Open Box":     "bg-purple-500/15 text-purple-400",
  "Canada Used":  "bg-yellow-500/15 text-yellow-400",
  "US Used":      "bg-orange-500/15 text-orange-400",
  "Nigeria Used": "bg-pink-500/15  text-pink-400",
};

export default function Phones({ showToast }) {
  const [data,       setData]       = useState({ phones: [], total: 0, totalPages: 1 });
  const [loading,    setLoading]    = useState(true);
  const [actionLoad, setActionLoad] = useState(false);

  // Filters
  const [search,    setSearch]    = useState("");
  const [brand,     setBrand]     = useState("");
  const [os,        setOs]        = useState("");
  const [condition, setCondition] = useState("");
  const [available, setAvailable] = useState("");
  const [page,      setPage]      = useState(1);
  const LIMIT = 15;

  // Modals
  const [modalPhone,   setModalPhone]   = useState(null);  // null=closed, false=add, obj=edit
  const [confirmPhone, setConfirmPhone] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchPhones({
        search, brand, os, condition, available, page, limit: LIMIT,
        sortBy: "createdAt", order: "desc",
      });
      setData(result);
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  }, [search, brand, os, condition, available, page]);

  useEffect(() => { load(); }, [load]);

  // Reset page when filters change
  useEffect(() => { setPage(1); }, [search, brand, os, condition, available]);

  const handleSave = async (payload) => {
    setActionLoad(true);
    try {
      if (modalPhone && modalPhone._id) {
        await updatePhone(modalPhone._id, payload);
        showToast("Phone updated successfully");
      } else {
        await createPhone(payload);
        showToast("Phone added successfully");
      }
      setModalPhone(null);
      load();
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setActionLoad(false);
    }
  };

  const handleDelete = async () => {
    setActionLoad(true);
    try {
      await deletePhone(confirmPhone._id);
      showToast(`"${confirmPhone.name}" deleted`);
      setConfirmPhone(null);
      load();
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setActionLoad(false);
    }
  };

  const handleToggle = async (phone) => {
    try {
      await togglePhone(phone._id);
      showToast(`"${phone.name}" ${phone.isAvailable ? "hidden" : "shown"} in catalog`);
      load();
    } catch (e) {
      showToast(e.message, "error");
    }
  };

  const clearFilters = () => {
    setSearch(""); setBrand(""); setOs(""); setCondition(""); setAvailable("");
  };
  const hasFilters = search || brand || os || condition || available !== "";

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">Phone Catalog</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {data.total} phones · page {page} of {data.totalPages}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load}
            aria-label="Refresh"
            className="p-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-gray-400
                       hover:text-white transition-colors border border-white/[0.06]">
            <RefreshCw size={15} />
          </button>
          <button onClick={() => setModalPhone(false)}
            className="flex items-center gap-2 bg-[#E50914] hover:bg-[#c4070f] px-4 py-2
                       rounded-lg text-sm font-semibold text-white transition-colors">
            <Plus size={15} /> Add Phone
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-[#13131a] border border-white/[0.06] rounded-xl p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name…"
              className="w-full bg-[#0c0c0e] border border-white/[0.07] text-white text-sm
                         rounded-lg pl-8 pr-3 py-2.5 focus:outline-none focus:border-[#E50914]/50
                         transition-colors placeholder:text-gray-700"
            />
          </div>

          {/* Brand */}
          <select value={brand} onChange={e => setBrand(e.target.value)}
            className="bg-[#0c0c0e] border border-white/[0.07] text-sm text-gray-300 rounded-lg
                       px-3 py-2.5 focus:outline-none focus:border-[#E50914]/50 transition-colors">
            <option value="">All Brands</option>
            <option value="Apple">Apple</option>
            <option value="Samsung">Samsung</option>
          </select>

          {/* OS */}
          <select value={os} onChange={e => setOs(e.target.value)}
            className="bg-[#0c0c0e] border border-white/[0.07] text-sm text-gray-300 rounded-lg
                       px-3 py-2.5 focus:outline-none focus:border-[#E50914]/50 transition-colors">
            <option value="">All OS</option>
            <option value="iOS">iOS</option>
            <option value="Android">Android</option>
          </select>

          {/* Availability */}
          <select value={available} onChange={e => setAvailable(e.target.value)}
            className="bg-[#0c0c0e] border border-white/[0.07] text-sm text-gray-300 rounded-lg
                       px-3 py-2.5 focus:outline-none focus:border-[#E50914]/50 transition-colors">
            <option value="">All Status</option>
            <option value="true">Available</option>
            <option value="false">Hidden</option>
          </select>
        </div>

        {hasFilters && (
          <button onClick={clearFilters}
            className="flex items-center gap-1.5 mt-3 text-xs text-gray-500 hover:text-gray-300 transition-colors">
            <X size={12} /> Clear filters
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-[#13131a] border border-white/[0.06] rounded-xl overflow-hidden">
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm" role="table" aria-label="Phone catalog">
            <thead>
              <tr className="border-b border-white/[0.05]">
                {["Name","Brand","OS","Price","Storage","Condition","Cameras","Status","Actions"].map(h => (
                  <th key={h} className="text-left text-[11px] font-semibold text-gray-600
                                         uppercase tracking-wider px-4 py-3 whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i} className="border-b border-white/[0.03]">
                    {[...Array(9)].map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="skeleton h-4 rounded" style={{ width: j === 0 ? "140px" : "60px" }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : data.phones.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-16 text-gray-600">
                    No phones match your filters.
                  </td>
                </tr>
              ) : (
                data.phones.map(phone => (
                  <tr key={phone._id}
                    className={`border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors
                                ${!phone.isAvailable ? "opacity-50" : ""}`}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-white max-w-[200px] truncate">{phone.name}</p>
                      {phone.isFoldable && (
                        <span className="text-[10px] text-purple-400">Foldable</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-400 whitespace-nowrap">{phone.brand}</td>
                    <td className="px-4 py-3 text-gray-400">{phone.os}</td>
                    <td className="px-4 py-3 text-white font-medium whitespace-nowrap">{fmt(phone.price)}</td>
                    <td className="px-4 py-3 text-gray-400">{phone.storage}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full
                                        ${COND_COLORS[phone.condition] ?? "bg-white/10 text-gray-400"}`}>
                        {phone.condition}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-center">{phone.cameraCount}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full
                                        ${phone.isAvailable
                                          ? "bg-green-500/15 text-green-400"
                                          : "bg-gray-500/15 text-gray-500"}`}>
                        {phone.isAvailable ? "Live" : "Hidden"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        {/* Toggle */}
                        <button onClick={() => handleToggle(phone)}
                          aria-label={phone.isAvailable ? "Hide phone" : "Show phone"}
                          title={phone.isAvailable ? "Hide from catalog" : "Show in catalog"}
                          className="p-1.5 rounded-lg text-gray-600 hover:text-white
                                     hover:bg-white/[0.07] transition-colors">
                          {phone.isAvailable ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                        {/* Edit */}
                        <button onClick={() => setModalPhone(phone)}
                          aria-label="Edit phone"
                          title="Edit"
                          className="p-1.5 rounded-lg text-gray-600 hover:text-blue-400
                                     hover:bg-blue-500/10 transition-colors">
                          <Pencil size={14} />
                        </button>
                        {/* Delete */}
                        <button onClick={() => setConfirmPhone(phone)}
                          aria-label="Delete phone"
                          title="Delete"
                          className="p-1.5 rounded-lg text-gray-600 hover:text-red-400
                                     hover:bg-red-500/10 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-white/[0.05]">
            <p className="text-xs text-gray-600">
              Showing {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, data.total)} of {data.total}
            </p>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage(p => p - 1)} disabled={page === 1}
                className="p-1.5 rounded-lg text-gray-500 hover:text-white disabled:opacity-30
                           hover:bg-white/[0.06] transition-colors">
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs text-gray-500">
                {page} / {data.totalPages}
              </span>
              <button onClick={() => setPage(p => p + 1)} disabled={page === data.totalPages}
                className="p-1.5 rounded-lg text-gray-500 hover:text-white disabled:opacity-30
                           hover:bg-white/[0.06] transition-colors">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {modalPhone !== null && (
        <PhoneModal
          phone={modalPhone || null}
          onSave={handleSave}
          onClose={() => setModalPhone(null)}
          loading={actionLoad}
        />
      )}
      {confirmPhone && (
        <ConfirmDialog
          title="Delete Phone"
          message={`Are you sure you want to permanently delete "${confirmPhone.name}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setConfirmPhone(null)}
          loading={actionLoad}
        />
      )}
    </div>
  );
}