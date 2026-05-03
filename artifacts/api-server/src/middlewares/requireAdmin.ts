import type { Request, Response, NextFunction } from "express";

export interface AdminRequest extends Request {
  adminUserId: string;
}

/**
 * Gates admin-only routes behind a valid Replit Auth session.
 * `authMiddleware` runs upstream and populates `req.user` when a valid
 * session exists; this middleware just enforces that it does.
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.isAuthenticated() || !req.user) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  (req as AdminRequest).adminUserId = req.user.id;
  next();
}
