import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient, getQueryFn } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { AdminLogin } from "./AdminLogin";
import { AdminWebEditor } from "./AdminWebEditor";
import { AdminGallery } from "./AdminGallery";
import { AdminContent } from "./AdminContent";
import { Monitor, Images, FileText, LogOut } from "lucide-react";

type Tab = "editor" | "gallery" | "content";

const TABS = [
  { id: "editor" as Tab, label: "Web Editor", icon: Monitor },
  { id: "gallery" as Tab, label: "Gallery", icon: Images },
  { id: "content" as Tab, label: "Content", icon: FileText },
];

export function AdminApp() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<Tab>("editor");

  const { data: user, isLoading } = useQuery<{ id: string; username: string } | null>({
    queryKey: ["/api/admin/me"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false,
  });

  const logoutMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/admin/logout").then((r) => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/me"] });
      toast({ title: "Logged out", description: "You have been signed out." });
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/me"] });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          <p className="text-zinc-500 text-sm">Loading…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AdminLogin />;
  }

  return (
    <div className="flex h-screen bg-black overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[260px] flex-shrink-0 flex flex-col border-r border-white/10 bg-zinc-950">
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
          <img
            src="/figmaAssets/back-innovation-zone-logo-png.png"
            alt="BIZ Logo"
            className="h-8 object-contain"
          />
          <div>
            <p className="text-white text-sm font-bold leading-tight">BIZ Admin</p>
            <p className="text-zinc-500 text-xs leading-tight">Site Manager</p>
          </div>
        </div>

        {/* Tab nav */}
        <nav className="flex flex-col gap-1 p-3 flex-1">
          <p className="text-zinc-600 text-[10px] uppercase tracking-widest font-semibold px-3 py-2">
            Tools
          </p>
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              data-testid={`nav-tab-${id}`}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === id
                  ? "bg-white text-black"
                  : "text-zinc-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </nav>

        {/* User + Logout */}
        <div className="px-3 py-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-7 h-7 rounded-full bg-zinc-700 flex items-center justify-center text-white text-xs font-bold">
              {user.username[0].toUpperCase()}
            </div>
            <p className="text-zinc-300 text-sm font-medium truncate">{user.username}</p>
          </div>
          <button
            data-testid="button-logout"
            onClick={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm text-zinc-500 hover:text-red-400 hover:bg-red-400/10 transition-all"
          >
            <LogOut className="w-4 h-4" />
            {logoutMutation.isPending ? "Logging out…" : "Log Out"}
          </button>
        </div>
      </aside>

      {/* Main panel */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {activeTab === "editor" && <AdminWebEditor />}
        {activeTab === "gallery" && <AdminGallery />}
        {activeTab === "content" && <AdminContent />}
      </main>
    </div>
  );
}
