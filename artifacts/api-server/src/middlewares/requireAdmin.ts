import type { Request, Response, NextFunction } from "express";
import { db } from "@workspace/db";
import { adminSessions } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

export interface AdminRequest extends Request {
  adminUserId: string;
}

export async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  const sessionId = (req as { cookies?: { admin_session?: string } }).cookies?.admin_session;
  if (!sessionId) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const sessions = await db.select().from(adminSessions).where(eq(adminSessions.id, sessionId));
  const session = sessions[0];
  if (!session) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
  if (session.expiresAt < new Date()) {
    await db.delete(adminSessions).where(eq(adminSessions.id, sessionId));
    res.status(401).json({ message: "Session expired" });
    return;
  }

  (req as AdminRequest).adminUserId = session.userId;
  next();
}
