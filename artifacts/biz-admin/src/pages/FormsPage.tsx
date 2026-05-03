import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Plus, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";

type FormSummary = {
  id: string;
  title: string;
  description: string;
  coverObjectPath: string | null;
  fields: unknown[];
  submissionCount: number;
  createdAt: string;
  updatedAt: string;
};

function coverSrc(path: string | null): string | null {
  if (!path) return null;
  return `/api/storage${path}`;
}

export function FormsPage() {
  const [, navigate] = useLocation();
  const { data: forms = [], isLoading, error } = useQuery<FormSummary[]>({
    queryKey: ["/api/admin/forms"],
    queryFn: async () => {
      const res = await fetch("/api/admin/forms", { credentials: "include" });
      if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
      return res.json();
    },
  });

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-white text-2xl font-bold">Forms</h1>
          <p className="text-zinc-500 text-sm mt-1">Build custom forms and view their submissions</p>
        </div>
        <Button
          onClick={() => navigate("/forms/new")}
          data-testid="button-create-form"
          className="bg-white text-black hover:bg-zinc-200 gap-2"
        >
          <Plus className="w-4 h-4" />
          Create new form
        </Button>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 mb-6 text-sm text-red-200">
          Could not load forms: {error instanceof Error ? error.message : "Unknown error"}
        </div>
      ) : null}

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4">
          {[0, 1].map((i) => (
            <div key={i} className="bg-zinc-900 border border-white/10 rounded-2xl h-32 animate-pulse" />
          ))}
        </div>
      ) : forms.length === 0 ? (
        <div className="text-center py-16 text-zinc-600">
          No forms yet. Click "Create new form" to build your first one.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {forms.map((f) => {
            const src = coverSrc(f.coverObjectPath);
            return (
              <button
                key={f.id}
                onClick={() => navigate(`/forms/${f.id}`)}
                data-testid={`card-form-${f.id}`}
                className="bg-zinc-900 border border-white/10 hover:border-white/30 rounded-2xl overflow-hidden text-left flex transition-all"
              >
                <div className="w-32 h-32 flex-shrink-0 bg-zinc-800 flex items-center justify-center">
                  {src ? (
                    <img src={src} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <ClipboardList className="w-8 h-8 text-zinc-600" />
                  )}
                </div>
                <div className="p-4 flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <h3 className="text-white font-semibold truncate">{f.title || "Untitled form"}</h3>
                    {f.description && (
                      <p className="text-zinc-500 text-xs mt-1 line-clamp-2">{f.description}</p>
                    )}
                  </div>
                  <p className="text-zinc-400 text-xs mt-2">
                    {f.submissionCount} submission{f.submissionCount === 1 ? "" : "s"}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
