import { useRef, useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2, Upload, ImageIcon, GripVertical } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type GalleryImage = {
  id: string;
  filename: string;
  objectPath: string | null;
  alt: string;
  caption: string;
  sortOrder: number;
  uploadedAt: string;
};

async function apiRequest(method: string, url: string, data?: unknown): Promise<Response> {
  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status}: ${text}`);
  }
  return res;
}

function imageSrc(image: GalleryImage): string {
  if (image.objectPath) return `/api/storage${image.objectPath}`;
  return `/api/uploads/${image.filename}`;
}

export function GalleryManagerPage() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragItem, setDragItem] = useState<string | null>(null);
  const [dragOverItem, setDragOverItem] = useState<string | null>(null);

  const { data: images = [], isLoading, error } = useQuery<GalleryImage[]>({
    queryKey: ["/api/admin/gallery"],
    queryFn: async () => {
      const res = await fetch("/api/admin/gallery", { credentials: "include" });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`${res.status}: ${text || res.statusText}`);
      }
      const json = (await res.json()) as unknown;
      return Array.isArray(json) ? (json as GalleryImage[]) : [];
    },
  });

  const sortedImages = (Array.isArray(images) ? images : []).slice().sort((a, b) => a.sortOrder - b.sortOrder);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/admin/gallery/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/admin/gallery"] });
      toast({ title: "Deleted", description: "Image removed from gallery." });
    },
    onError: () => toast({ title: "Error", description: "Failed to delete image.", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, field, value }: { id: string; field: string; value: string | number }) =>
      apiRequest("PATCH", `/api/admin/gallery/${id}`, { [field]: value }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["/api/admin/gallery"] }),
  });

  async function uploadOne(file: File, sortOrder: number): Promise<boolean> {
    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: `${file.name} is not an image.`, variant: "destructive" });
      return false;
    }
    try {
      const reqRes = await fetch("/api/storage/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type }),
      });
      if (!reqRes.ok) throw new Error(`request-url ${reqRes.status}`);
      const { uploadURL, objectPath } = (await reqRes.json()) as { uploadURL: string; objectPath: string };

      const putRes = await fetch(uploadURL, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!putRes.ok) throw new Error(`PUT ${putRes.status}`);

      await apiRequest("POST", "/api/admin/gallery", {
        objectPath,
        filename: file.name,
        alt: file.name.replace(/\.[^/.]+$/, ""),
        caption: "",
        sortOrder,
      });
      return true;
    } catch (err) {
      toast({ title: "Upload failed", description: String(err), variant: "destructive" });
      return false;
    }
  }

  async function uploadFiles(files: File[]) {
    setUploading(true);
    let successCount = 0;
    for (const file of files) {
      const ok = await uploadOne(file, images.length + successCount);
      if (ok) successCount++;
    }
    setUploading(false);
    if (successCount > 0) {
      qc.invalidateQueries({ queryKey: ["/api/admin/gallery"] });
      toast({ title: "Uploaded", description: `${successCount} image(s) uploaded.` });
    }
  }

  const handleDragStart = useCallback((id: string) => setDragItem(id), []);
  const handleDragEnter = useCallback((id: string) => { if (id !== dragItem) setDragOverItem(id); }, [dragItem]);
  const handleDragEnd = useCallback(async () => {
    if (!dragItem || !dragOverItem || dragItem === dragOverItem) {
      setDragItem(null); setDragOverItem(null); return;
    }
    const fromIndex = sortedImages.findIndex((img) => img.id === dragItem);
    const toIndex = sortedImages.findIndex((img) => img.id === dragOverItem);
    if (fromIndex === -1 || toIndex === -1) { setDragItem(null); setDragOverItem(null); return; }
    const reordered = [...sortedImages];
    const [moved] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, moved);
    for (let i = 0; i < reordered.length; i++) {
      if (reordered[i].sortOrder !== i) {
        await apiRequest("PATCH", `/api/admin/gallery/${reordered[i].id}`, { sortOrder: i });
      }
    }
    qc.invalidateQueries({ queryKey: ["/api/admin/gallery"] });
    setDragItem(null); setDragOverItem(null);
  }, [dragItem, dragOverItem, sortedImages, qc]);

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-white text-2xl font-bold">Gallery Manager</h1>
          <p className="text-zinc-500 text-sm mt-1">Upload and manage gallery images</p>
        </div>
        <Button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="bg-white text-black hover:bg-zinc-200 gap-2"
        >
          <Upload className="w-4 h-4" />
          {uploading ? "Uploading…" : "Upload Images"}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => { if (e.target.files) uploadFiles(Array.from(e.target.files)); }}
        />
      </div>

      <div
        className={`border-2 border-dashed rounded-2xl p-8 mb-8 text-center transition-colors ${
          dragOver ? "border-white/40 bg-white/5" : "border-white/10"
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          uploadFiles(Array.from(e.dataTransfer.files));
        }}
      >
        <ImageIcon className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
        <p className="text-zinc-500 text-sm">Drag & drop images here, or click Upload Images</p>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 mb-6 text-sm text-red-200">
          Could not load gallery: {error instanceof Error ? error.message : "Unknown error"}
          {error instanceof Error && error.message.startsWith("401") ? " — please log in to the admin API." : ""}
        </div>
      ) : null}

      {isLoading ? (
        <div className="grid grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-zinc-900 border border-white/10 rounded-xl aspect-square animate-pulse" />
          ))}
        </div>
      ) : sortedImages.length === 0 ? (
        <div className="text-center py-16 text-zinc-600">No images yet. Upload some above.</div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {sortedImages.map((image) => (
            <div
              key={image.id}
              draggable
              onDragStart={() => handleDragStart(image.id)}
              onDragEnter={() => handleDragEnter(image.id)}
              onDragEnd={handleDragEnd}
              className={`bg-zinc-900 border rounded-xl overflow-hidden group transition-all ${
                dragOverItem === image.id ? "border-white/40 scale-105" : "border-white/10"
              }`}
            >
              <div className="relative aspect-square overflow-hidden">
                <img
                  src={imageSrc(image)}
                  alt={image.alt}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 pointer-events-none"
                />
                <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <GripVertical className="w-4 h-4 text-white drop-shadow" />
                </div>
              </div>
              <div className="p-3 flex flex-col gap-2">
                <Input
                  defaultValue={image.alt}
                  placeholder="Alt text"
                  className="bg-zinc-800 border-white/10 text-white text-xs h-7 px-2"
                  onBlur={(e) => {
                    if (e.target.value !== image.alt)
                      updateMutation.mutate({ id: image.id, field: "alt", value: e.target.value });
                  }}
                />
                <Input
                  defaultValue={image.caption}
                  placeholder="Caption"
                  className="bg-zinc-800 border-white/10 text-white text-xs h-7 px-2"
                  onBlur={(e) => {
                    if (e.target.value !== image.caption)
                      updateMutation.mutate({ id: image.id, field: "caption", value: e.target.value });
                  }}
                />
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteMutation.mutate(image.id)}
                  disabled={deleteMutation.isPending}
                  className="w-full h-7 text-xs gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
