import rateLimit from "express-rate-limit";

/**
 * Rate limiter for unauthenticated public POST endpoints
 * (newsletter, form submissions, etc.). Generous enough for normal use,
 * tight enough to discourage spam / DoS.
 */
export const publicWriteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many requests. Please try again later." },
});

/**
 * Tighter limiter for endpoints that touch the public face-tagging surface.
 */
export const publicReadLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 240,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many requests. Please slow down." },
});
