import { useLocation } from "wouter";
import { LayoutDashboard, Images, Scan, FileText, Globe, Users, LogOut } from "lucide-react";
import { useAuth } from "@workspace/replit-auth-web";

const NAV = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/gallery", label: "Gallery Manager", icon: Images },
  { path: "/faces", label: "Face Tagging", icon: Scan },
  { path: "/content", label: "Content Manager", icon: FileText },
  { path: "/web-editor", label: "Web Editor", icon: Globe },
  { path: "/subscribers", label: "Subscribers", icon: Users },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location, navigate] = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="flex h-screen bg-black overflow-hidden">
      <aside className="w-[240px] flex-shrink-0 flex flex-col border-r border-white/10 bg-zinc-950">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
          <img
            src={`${import.meta.env.BASE_URL}back-innovation-zone-logo-png.png`}
            alt="BIZ Logo"
            className="h-8 object-contain"
          />
          <div>
            <p className="text-white text-sm font-bold leading-tight">BIZ Admin</p>
            <p className="text-zinc-500 text-xs leading-tight">Control Center</p>
          </div>
        </div>

        <nav className="flex flex-col gap-1 p-3 flex-1">
          <p className="text-zinc-600 text-[10px] uppercase tracking-widest font-semibold px-3 py-2">
            Navigation
          </p>
          {NAV.map(({ path, label, icon: Icon }) => {
            const active = location === path || (path !== "/" && location.startsWith(path));
            return (
              <button
                key={path}
                onClick={() => navigate(path)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-left w-full ${
                  active
                    ? "bg-white text-black"
                    : "text-zinc-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="px-3 py-3 border-t border-white/10 space-y-2">
          {user && (
            <div className="px-2 text-xs">
              <p className="text-zinc-400 truncate">
                {user.firstName || user.email || "Signed in"}
              </p>
              {user.email && user.firstName && (
                <p className="text-zinc-600 truncate">{user.email}</p>
              )}
            </div>
          )}
          <button
            onClick={logout}
            data-testid="button-logout"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all w-full"
          >
            <LogOut className="w-4 h-4" />
            Log out
          </button>
          <div className="px-2 pt-1">
            <p className="text-zinc-600 text-xs">Black Innovation Zone</p>
            <p className="text-zinc-700 text-xs">Admin Portal v1.0</p>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden bg-black">
        {children}
      </main>
    </div>
  );
}
