import express    from "express";
import cors       from "cors";
import mongoose   from "mongoose";
import dotenv     from "dotenv";
import phoneRoutes     from "./routes/phoneRoutes.js";
import recommendRoutes from "./routes/recommendRoutes.js";
import adminRoutes     from "./routes/adminRoutes.js";

dotenv.config();

const app = express();

// ── CORS — allow frontend + admin (dev and production) ───────────────────
const ALLOWED_ORIGINS = [
  process.env.CLIENT_URL || "http://localhost:5173",
  process.env.ADMIN_URL  || "http://localhost:5174",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (curl, Postman, mobile apps)
      if (!origin) return callback(null, true);
      if (ALLOWED_ORIGINS.includes(origin)) return callback(null, true);
      callback(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
    methods:     ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// REMOVED: app.options("/*", cors()); - not needed as cors() middleware handles this

app.use(express.json({ limit: "1mb" }));

// ── MongoDB ──────────────────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  });

// ── Routes ───────────────────────────────────────────────────────────────
app.use("/api/phones",    phoneRoutes);
app.use("/api/recommend", recommendRoutes);
app.use("/api/admin",     adminRoutes);   // all protected inside

// ── Health check ─────────────────────────────────────────────────────────
app.get("/api/health", (req, res) =>
  res.json({
    status:    "ok",
    timestamp:  new Date().toISOString(),
    db:         mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  })
);

// ── Global error handler ─────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error", message: err.message });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Allowed origins: ${ALLOWED_ORIGINS.join(", ")}`);
});