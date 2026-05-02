import { useRef, useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Upload, ImageIcon, GripVertical } from "lucide-react";
type GalleryImage = { id: string; filename: string; alt: string; caption: string; sortOrder: number; uploadedAt: Date };

export function AdminGallery() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragItem, setDragItem] = useState<string | null>(null);
  const [dragOverItem, setDragOverItem] = useState<string | null>(null);

  const { data: images = [], isLoading } = useQuery<GalleryImage[]>({
    queryKey: ["/api/admin/gallery"],
  });

  const sortedImages = [...images].sort((a, b) => a.sortOrder - b.sortOrder);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/admin/gallery/${id}`).then((r) => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/gallery"] });
      toast({ title: "Deleted", description: "Image removed from gallery." });
    },
    onError: () => toast({ title: "Error", description: "Failed to delete image.", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, field, value }: { id: string; field: string; value: string | number }) =>
      apiRequest("PATCH", `/api/admin/gallery/${id}`, { [field]: value }).then((r) => r.json()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/admin/gallery"] }),
  });

  async function uploadFiles(files: File[]) {
    setUploading(true);
    let successCount = 0;
    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        toast({ title: "Invalid file", description: `${file.name} is not an image.`, variant: "destructive" });
        continue;
      }
      const formData = new FormData();
      formData.append("image", file);
      formData.append("alt", file.name.replace(/\.[^/.]+$/, ""));
      formData.append("caption", "");
      formData.append("sortOrder", String(images.length + successCount));

      try {
        const res = await fetch("/api/admin/gallery", {
          method: "POST",
          body: formData,
          credentials: "include",
        });
        if (!res.ok) throw new Error(await res.text());
        successCount++;
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        toast({ title: "Upload failed", description: msg, variant: "destructive" });
      }
    }
    setUploading(false);
    if (successCount > 0) {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/gallery"] });
      toast({ title: "Uploaded", description: `${successCount} image(s) uploaded.` });
    }
  }

  // Drag-and-drop reorder
  const handleDragStart = useCallback((id: string) => {
    setDragItem(id);
  }, []);

  const handleDragEnter = useCallback((id: string) => {
    if (id !== dragItem) setDragOverItem(id);
  }, [dragItem]);

  const handleDragEnd = useCallback(async () => {
    if (!dragItem || !dragOverItem || dragItem === dragOverItem) {
      setDragItem(null);
      setDragOverItem(null);
      return;
    }

    const fromIndex = sortedImages.findIndex((img) => img.id === dragItem);
    const toIndex = sortedImages.findIndex((img) => img.id === dragOverItem);
    if (fromIndex === -1 || toIndex === -1) {
      setDragItem(null);
      setDragOverItem(null);
      return;
    }

    // Build new order
    const reordered = [...sortedImages];
    const [moved] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, moved);

    // Update sort_order for all affected images
    const updates = reordered.map((img, i) =>
      apiRequest("PATCH", `/api/admin/gallery/${img.id}`, { sortOrder: i }).then((r) => r.json())
    );
    try {
      await Promise.all(updates);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/gallery"] });
    } catch {
      toast({ title: "Error", description: "Failed to save new order.", variant: "destructive" });
    }

    setDragItem(null);
    setDragOverItem(null);
  }, [dragItem, dragOverItem, sortedImages, toast]);

  return (
    <div className="flex flex-col h-full overflow-auto p-6 gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white text-xl font-bold">Gallery Manager</h2>
          <p className="text-zinc-500 text-sm mt-1">{images.length} images · Drag to reorder</p>
        </div>
      </div>

      {/* Upload zone */}
      <div
        data-testid="gallery-upload-zone"
        className={`border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center gap-4 cursor-pointer transition-colors ${
          dragOver ? "border-blue-500 bg-blue-500/10" : "border-white/20 hover:border-white/40 bg-zinc-900/50"
        }`}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const files = Array.from(e.dataTransfer.files);
          uploadFiles(files);
        }}
      >
        {uploading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            <div className="text-zinc-400 text-sm">Uploading…</div>
          </div>
        ) : (
          <>
            <Upload className="w-8 h-8 text-zinc-500" />
            <div className="text-center">
              <p className="text-white font-medium">Drop images here or click to upload</p>
              <p className="text-zinc-500 text-sm">PNG, JPG, GIF, WebP — max 10MB each</p>
            </div>
          </>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            if (files.length) uploadFiles(files);
            e.target.value = "";
          }}
        />
      </div>

      {/* Gallery grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-square rounded-xl bg-zinc-800 animate-pulse" />
          ))}
        </div>
      ) : sortedImages.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
          <ImageIcon className="w-12 h-12 text-zinc-700" />
          <p className="text-zinc-500">No gallery images yet. Upload your first image above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {sortedImages.map((image) => (
            <div
              key={image.id}
              data-testid={`gallery-image-${image.id}`}
              draggable
              onDragStart={() => handleDragStart(image.id)}
              onDragEnter={() => handleDragEnter(image.id)}
              onDragEnd={handleDragEnd}
              onDragOver={(e) => e.preventDefault()}
              className={`group relative flex flex-col rounded-xl overflow-hidden border bg-zinc-900 transition-all cursor-grab active:cursor-grabbing ${
                dragOverItem === image.id
                  ? "border-blue-500 scale-[1.02] shadow-[0_0_20px_rgba(59,130,246,0.3)]"
                  : dragItem === image.id
                  ? "border-white/10 opacity-50"
                  : "border-white/10"
              }`}
            >
              {/* Drag handle */}
              <div className="absolute top-2 left-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="bg-black/60 rounded p-1">
                  <GripVertical className="w-3.5 h-3.5 text-white/70" />
                </div>
              </div>

              <div className="aspect-square overflow-hidden">
                <img
                  src={`/uploads/${image.filename}`}
                  alt={image.alt}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 pointer-events-none"
                />
              </div>
              <div className="p-3 flex flex-col gap-2">
                <Input
                  data-testid={`input-alt-${image.id}`}
                  defaultValue={image.alt}
                  placeholder="Alt text"
                  className="bg-zinc-800 border-white/10 text-white text-xs h-7 px-2"
                  onBlur={(e) => {
                    if (e.target.value !== image.alt) {
                      updateMutation.mutate({ id: image.id, field: "alt", value: e.target.value });
                    }
                  }}
                />
                <Input
                  data-testid={`input-caption-${image.id}`}
                  defaultValue={image.caption}
                  placeholder="Caption"
                  className="bg-zinc-800 border-white/10 text-white text-xs h-7 px-2"
                  onBlur={(e) => {
                    if (e.target.value !== image.caption) {
                      updateMutation.mutate({ id: image.id, field: "caption", value: e.target.value });
                    }
                  }}
                />
                <Button
                  variant="destructive"
                  size="sm"
                  data-testid={`button-delete-${image.id}`}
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
