/**
 * adminAuth.js
 * Simple Bearer token middleware for admin routes.
 * Token is set in the backend .env as ADMIN_SECRET.
 *
 * Usage in routes:
 *   import adminAuth from "../middleware/adminAuth.js";
 *   router.get("/", adminAuth, handler);
 */

export default function adminAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization ?? "";
    const token      = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : null;

    if (!token) {
      return res.status(401).json({ error: "Unauthorised — no token provided" });
    }

    if (token !== process.env.ADMIN_SECRET) {
      return res.status(403).json({ error: "Forbidden — invalid token" });
    }

    next();
  } catch (err) {
    res.status(500).json({ error: "Auth error", message: err.message });
  }
}