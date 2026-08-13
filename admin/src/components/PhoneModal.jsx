import { useState, useEffect } from "react";
import { X, Save, Loader2 } from "lucide-react";

const FIELDS = [
  { key: "name",            label: "Phone Name",      type: "text",   required: true },
  { key: "brand",           label: "Brand",           type: "select", options: ["Apple","Samsung"], required: true },
  { key: "os",              label: "OS",              type: "select", options: ["iOS","Android"],   required: true },
  { key: "price",           label: "Price (₦)",       type: "number", required: true },
  { key: "storage",         label: "Storage",         type: "select", options: ["32GB","64GB","128GB","256GB","512GB","1TB"] },
  { key: "condition",       label: "Condition",       type: "select", options: ["Brand New","UK Used","Canada Used","US Used","Nigeria Used","Open Box"] },
  { key: "cameraCount",     label: "Camera Count",    type: "select", options: ["1","2","3","4"] },
  { key: "cameraScore",     label: "Camera Score (1-10)",      type: "number" },
  { key: "batteryScore",    label: "Battery Score (1-10)",     type: "number" },
  { key: "gamingScore",     label: "Gaming Score (1-10)",      type: "number" },
  { key: "performanceScore",label: "Performance Score (1-10)", type: "number" },
];

const EMPTY = {
  name: "", brand: "Apple", os: "iOS", price: "",
  storage: "128GB", condition: "Brand New", cameraCount: "2",
  cameraScore: "", batteryScore: "", gamingScore: "", performanceScore: "",
  isFoldable: false, isAvailable: true,
};

export default function PhoneModal({ phone, onSave, onClose, loading }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (phone) {
      setForm({
        name:             phone.name             ?? "",
        brand:            phone.brand            ?? "Apple",
        os:               phone.os               ?? "iOS",
        price:            phone.price            ?? "",
        storage:          phone.storage          ?? "128GB",
        condition:        phone.condition        ?? "Brand New",
        cameraCount:      String(phone.cameraCount ?? 2),
        cameraScore:      phone.cameraScore      ?? "",
        batteryScore:     phone.batteryScore     ?? "",
        gamingScore:      phone.gamingScore      ?? "",
        performanceScore: phone.performanceScore ?? "",
        isFoldable:       phone.isFoldable       ?? false,
        isAvailable:      phone.isAvailable      ?? true,
      });
    } else {
      setForm(EMPTY);
    }
    setErrors({});
  }, [phone]);

  const set = (key, val) => {
    setForm(p => ({ ...p, [key]: val }));
    setErrors(e => ({ ...e, [key]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim())        e.name  = "Name is required";
    if (!form.price || form.price <= 0) e.price = "Valid price is required";
    const scores = ["cameraScore","batteryScore","gamingScore","performanceScore"];
    scores.forEach(s => {
      const v = Number(form[s]);
      if (form[s] !== "" && (v < 1 || v > 10)) e[s] = "Must be 1–10";
    });
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const payload = {
      ...form,
      price:            Number(form.price),
      cameraCount:      Number(form.cameraCount),
      cameraScore:      Number(form.cameraScore)      || undefined,
      batteryScore:     Number(form.batteryScore)     || undefined,
      gamingScore:      Number(form.gamingScore)      || undefined,
      performanceScore: Number(form.performanceScore) || undefined,
      isFoldable:       form.isFoldable || /fold|flip/i.test(form.name),
    };
    onSave(payload);
  };

  const isEdit = !!phone;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog" aria-modal="true" aria-label={isEdit ? "Edit phone" : "Add new phone"}>
      <div className="bg-[#13131a] border border-white/10 rounded-2xl w-full max-w-2xl
                      max-h-[90vh] overflow-y-auto scrollbar-thin shadow-2xl">

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/[0.06] sticky top-0
                        bg-[#13131a] z-10">
          <div>
            <h2 className="text-lg font-bold text-white">
              {isEdit ? "Edit Phone" : "Add New Phone"}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {isEdit ? `Editing: ${phone.name}` : "Fill in the details below"}
            </p>
          </div>
          <button onClick={onClose} aria-label="Close"
            className="p-2 rounded-lg text-gray-500 hover:text-white hover:bg-white/[0.05] transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FIELDS.map(({ key, label, type, options, required }) => (
            <div key={key} className={key === "name" ? "sm:col-span-2" : ""}>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">
                {label} {required && <span className="text-[#E50914]">*</span>}
              </label>

              {type === "select" ? (
                <select
                  value={form[key]}
                  onChange={e => set(key, e.target.value)}
                  className="w-full bg-[#0c0c0e] border border-white/[0.08] text-white text-sm
                             rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#E50914]/60
                             transition-colors"
                >
                  {options.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              ) : (
                <input
                  type={type}
                  value={form[key]}
                  onChange={e => set(key, e.target.value)}
                  min={type === "number" ? 0 : undefined}
                  placeholder={key === "price" ? "e.g. 850000" : ""}
                  className={`w-full bg-[#0c0c0e] border text-white text-sm rounded-lg px-3 py-2.5
                             focus:outline-none transition-colors
                             ${errors[key]
                               ? "border-red-500/60 focus:border-red-500"
                               : "border-white/[0.08] focus:border-[#E50914]/60"}`}
                />
              )}
              {errors[key] && (
                <p className="text-red-400 text-[11px] mt-1">{errors[key]}</p>
              )}
            </div>
          ))}

          {/* Toggles */}
          <div className="sm:col-span-2 grid grid-cols-2 gap-4">
            {[
              { key: "isFoldable",  label: "Foldable / Flip phone" },
              { key: "isAvailable", label: "Available in catalog" },
            ].map(({ key, label }) => (
              <label key={key}
                className="flex items-center gap-3 bg-[#0c0c0e] border border-white/[0.08]
                           rounded-lg px-4 py-3 cursor-pointer hover:border-white/20 transition-colors">
                <div
                  onClick={() => set(key, !form[key])}
                  className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer
                    ${form[key] ? "bg-[#E50914]" : "bg-white/10"}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow
                                   transition-all duration-200
                                   ${form[key] ? "left-5" : "left-0.5"}`} />
                </div>
                <span className="text-sm text-gray-300">{label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-white/[0.06]
                        sticky bottom-0 bg-[#13131a]">
          <button onClick={onClose} disabled={loading}
            className="px-5 py-2.5 rounded-lg text-sm text-gray-400 hover:text-white
                       bg-white/[0.04] hover:bg-white/[0.08] transition-colors">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={loading}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#E50914] hover:bg-[#c4070f]
                       transition-colors rounded-lg text-sm font-semibold text-white disabled:opacity-50">
            {loading ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            {isEdit ? "Save Changes" : "Add Phone"}
          </button>
        </div>
      </div>
    </div>
  );
}