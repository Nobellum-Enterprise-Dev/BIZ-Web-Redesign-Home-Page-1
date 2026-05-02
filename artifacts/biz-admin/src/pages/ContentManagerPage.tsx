import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Edit2, Check, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ContentItem = {
  id: number;
  type: string;
  title: string;
  body: string;
  status: string;
  date: string;
  createdAt: string;
};

const TYPES = ["press-release", "event"] as const;
type ItemType = (typeof TYPES)[number];

const TYPE_LABELS: Record<ItemType, string> = {
  "press-release": "Press Releases",
  "event": "Events",
};

async function apiRequest(method: string, url: string, data?: unknown): Promise<Response> {
  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  return res;
}

function ItemRow({ item, onDelete, onUpdate }: {
  item: ContentItem;
  onDelete: (id: number) => void;
  onUpdate: (id: number, data: Partial<ContentItem>) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(item.title);
  const [body, setBody] = useState(item.body);
  const [date, setDate] = useState(item.date);
  const [status, setStatus] = useState(item.status);

  return (
    <div className="bg-zinc-900 border border-white/10 rounded-xl p-4">
      {editing ? (
        <div className="flex flex-col gap-3">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="bg-zinc-800 border-white/10 text-white"
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Body"
            rows={3}
            className="bg-zinc-800 border border-white/10 text-white text-sm rounded-md px-3 py-2 resize-none focus:outline-none focus:border-white/30"
          />
          <div className="flex gap-2">
            <Input
              value={date}
              onChange={(e) => setDate(e.target.value)}
              placeholder="Date (e.g. 2025-06-01)"
              className="bg-zinc-800 border-white/10 text-white text-sm flex-1"
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="bg-zinc-800 border border-white/10 text-white text-sm rounded-md px-3 py-2 focus:outline-none"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              className="gap-1 bg-white text-black hover:bg-zinc-200"
              onClick={() => {
                onUpdate(item.id, { title, body, date, status });
                setEditing(false);
              }}
            >
              <Check className="w-3 h-3" /> Save
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="gap-1 text-zinc-400 hover:text-white"
              onClick={() => setEditing(false)}
            >
              <X className="w-3 h-3" /> Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <p className="text-white font-medium text-sm truncate">{item.title}</p>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  item.status === "published"
                    ? "bg-green-500/20 text-green-400"
                    : "bg-zinc-700 text-zinc-400"
                }`}
              >
                {item.status}
              </span>
            </div>
            {item.date && <p className="text-zinc-500 text-xs mb-1">{item.date}</p>}
            {item.body && <p className="text-zinc-500 text-xs line-clamp-2">{item.body}</p>}
          </div>
          <div className="flex gap-1 flex-shrink-0">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setEditing(true)}
              className="w-7 h-7 p-0 text-zinc-400 hover:text-white"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onDelete(item.id)}
              className="w-7 h-7 p-0 text-zinc-600 hover:text-red-400"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function NewItemForm({ type, onCreated }: { type: string; onCreated: () => void }) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  async function submit() {
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await apiRequest("POST", "/api/content-items", { type, title: title.trim(), date });
      setTitle("");
      setDate("");
      onCreated();
      toast({ title: "Created", description: "Item saved." });
    } catch {
      toast({ title: "Error", description: "Failed to create item.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-zinc-900/50 border border-white/10 rounded-xl p-4 flex gap-2">
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={`New ${type === "press-release" ? "press release" : "event"} title…`}
        className="bg-zinc-800 border-white/10 text-white flex-1"
        onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
      />
      <Input
        value={date}
        onChange={(e) => setDate(e.target.value)}
        placeholder="Date"
        className="bg-zinc-800 border-white/10 text-white w-32"
      />
      <Button
        onClick={submit}
        disabled={submitting || !title.trim()}
        className="bg-white text-black hover:bg-zinc-200 gap-1"
        size="sm"
      >
        <Plus className="w-3.5 h-3.5" /> Add
      </Button>
    </div>
  );
}

export function ContentManagerPage() {
  const [activeTab, setActiveTab] = useState<ItemType>("press-release");
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: items = [], isLoading } = useQuery<ContentItem[]>({
    queryKey: ["/api/content-items", activeTab],
    queryFn: () =>
      fetch(`/api/content-items?type=${activeTab}`, { credentials: "include" }).then((r) => r.json()),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/content-items/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/content-items", activeTab] });
      toast({ title: "Deleted" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<ContentItem> }) =>
      apiRequest("PATCH", `/api/content-items/${id}`, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/content-items", activeTab] }),
  });

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="mb-6">
        <h1 className="text-white text-2xl font-bold">Content Manager</h1>
        <p className="text-zinc-500 text-sm mt-1">Manage press releases and events</p>
      </div>

      <div className="flex gap-1 p-1 bg-zinc-900 rounded-xl mb-6 w-fit border border-white/10">
        {TYPES.map((type) => (
          <button
            key={type}
            onClick={() => setActiveTab(type)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === type ? "bg-white text-black" : "text-zinc-400 hover:text-white"
            }`}
          >
            {TYPE_LABELS[type]}
          </button>
        ))}
      </div>

      <NewItemForm
        type={activeTab}
        onCreated={() => qc.invalidateQueries({ queryKey: ["/api/content-items", activeTab] })}
      />

      <div className="mt-4 flex flex-col gap-3">
        {isLoading ? (
          <div className="text-center py-8 text-zinc-600">Loading…</div>
        ) : items.length === 0 ? (
          <div className="text-center py-8 text-zinc-600">
            No {TYPE_LABELS[activeTab].toLowerCase()} yet. Add one above.
          </div>
        ) : (
          items.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              onDelete={(id) => deleteMutation.mutate(id)}
              onUpdate={(id, data) => updateMutation.mutate({ id, data })}
            />
          ))
        )}
      </div>
    </div>
  );
}
