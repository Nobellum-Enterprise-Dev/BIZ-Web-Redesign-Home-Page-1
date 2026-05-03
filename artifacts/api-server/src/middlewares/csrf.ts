import type { Request, Response, NextFunction } from "express";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function getAllowedHosts(req: Request): Set<string> {
  const hosts = new Set<string>();
  const fwd = req.headers["x-forwarded-host"];
  const host = req.headers["host"];
  if (typeof fwd === "string") fwd.split(",").forEach((h) => hosts.add(h.trim()));
  if (typeof host === "string") hosts.add(host);
  const replitDomains = process.env.REPLIT_DOMAINS;
  if (replitDomains) {
    replitDomains.split(",").forEach((d) => hosts.add(d.trim()));
  }
  return hosts;
}

/**
 * Same-origin check for state-changing requests on cookie-authenticated routes.
 * Mitigates CSRF by rejecting cross-site POST/PUT/PATCH/DELETE that try to
 * piggy-back on the admin session cookie.
 */
export function sameOriginCsrf(req: Request, res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const origin = req.headers["origin"];
  const referer = req.headers["referer"];
  const source = typeof origin === "string" ? origin : typeof referer === "string" ? referer : null;

  // Allow requests with no Origin/Referer only if there is no session cookie
  // attached (purely server-to-server / curl). Prevents drive-by CSRF from
  // browsers, which always send Origin on cross-site POSTs.
  if (!source) {
    if (req.cookies && Object.keys(req.cookies).length > 0) {
      res.status(403).json({ message: "Missing Origin header" });
      return;
    }
    next();
    return;
  }

  let sourceHost: string;
  try {
    sourceHost = new URL(source).host;
  } catch {
    res.status(403).json({ message: "Invalid Origin header" });
    return;
  }

  const allowed = getAllowedHosts(req);
  if (!allowed.has(sourceHost)) {
    res.status(403).json({ message: "Cross-origin request blocked" });
    return;
  }

  next();
}
