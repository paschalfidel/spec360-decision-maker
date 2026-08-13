/**
 * questions.js
 * Each question has:
 *  - id:       key stored in answers object
 *  - question: displayed heading
 *  - hint:     (optional) sub-text shown below the question
 *  - options:  array of { label, icon, description? }
 */
export const questions = [
  {
    id: "budget",
    question: "What is your budget?",
    hint: "We'll only show phones within your chosen range.",
    options: [
      { label: "Below ₦200k",   icon: "💵" },
      { label: "₦200k - ₦500k", icon: "💴" },
      { label: "₦500k - ₦800k", icon: "💶" },
      { label: "₦800k - ₦1.1M", icon: "💷" },
      { label: "₦1.1M - ₦1.4M", icon: "💎" },
      { label: "₦1.4M - ₦1.7M", icon: "💎" },
      { label: "₦1.7M - ₦2M",   icon: "🏆" },
      { label: "Above ₦2M",      icon: "🏆" },
    ],
  },
  {
    id: "os",
    question: "Which ecosystem do you prefer?",
    hint: "Choose 'No Preference' to see one Apple and one Samsung pick.",
    options: [
      { label: "iOS",           icon: "🍎", description: "Apple — seamless, secure, long updates" },
      { label: "Android",       icon: "🤖", description: "Samsung — flexible, feature-rich, customisable" },
      { label: "No Preference", icon: "🔀", description: "Show me both ecosystems" },
    ],
  },
  {
    id: "formFactor",
    question: "What phone style do you want?",
    hint: "Foldables are Samsung-only — there are no iPhone foldables yet.",
    options: [
      { label: "Standard (Regular)", icon: "📱", description: "Classic slab design" },
      { label: "Foldable / Flip",    icon: "📂", description: "Fold or flip form factor" },
      { label: "No Preference",      icon: "🔀", description: "Any style works" },
    ],
  },
  {
    id: "usage",
    question: "What will you mostly use the phone for?",
    hint: "Select your primary use case.",
    options: [
      { label: "Everyday Use",    icon: "☀️",  description: "Calls, WhatsApp, browsing, social media" },
      { label: "Photography",     icon: "📸",  description: "Photos, videos, content creation" },
      { label: "Gaming",          icon: "🎮",  description: "Mobile games, streaming, heavy apps" },
      { label: "Business / Work", icon: "💼",  description: "Email, productivity, multitasking" },
    ],
  },
  {
    id: "camera",
    question: "Is camera quality a top priority?",
    hint: "This adds extra weight to camera scores when ranking phones.",
    options: [
      { label: "Yes — it's very important", icon: "📷" },
      { label: "No — good enough is fine",  icon: "🤙" },
    ],
  },
  {
    id: "cameraSetup",
    question: "How many rear cameras do you need?",
    hint: "Foldables come with Dual or Triple cameras only.",
    options: [
      { label: "Single (1 camera)",  icon: "1️⃣", description: "Simple — great for calls & basics" },
      { label: "Dual (2 cameras)",   icon: "2️⃣", description: "Wide + ultra-wide" },
      { label: "Triple (3 cameras)", icon: "3️⃣", description: "Wide + ultra-wide + telephoto" },
      { label: "No Preference",      icon: "🔀", description: "Camera count doesn't matter" },
    ],
  },
  {
    id: "battery",
    question: "How important is battery life?",
    hint: "Samsung Ultras and iPhone Pro Max lead on battery.",
    options: [
      { label: "Critical — I hate charging often", icon: "🔋" },
      { label: "Average is fine",                  icon: "⚡" },
    ],
  },
  {
    id: "storage",
    question: "How much internal storage do you need?",
    hint: "All phones support cloud storage — local storage is for offline use.",
    options: [
      { label: "64GB is fine", icon: "💾", description: "Light user — stream everything" },
      { label: "128GB",        icon: "💾", description: "Casual — photos & apps" },
      { label: "256GB",        icon: "💾", description: "Regular — lots of photos & videos" },
      { label: "512GB",        icon: "💾", description: "Heavy — offline content & large apps" },
      { label: "1TB+",         icon: "💾", description: "Power user — maximum local storage" },
    ],
  },
  {
    id: "condition",
    question: "What phone condition do you prefer?",
    hint: "Open Box / UK Used phones are tested and look near-new at lower prices.",
    options: [
      { label: "Brand New",         icon: "🆕", description: "Sealed box, full warranty" },
      { label: "Open Box / UK Used", icon: "✅", description: "Near-new, inspected, better value" },
    ],
  },
];