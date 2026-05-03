import { useEffect, useRef, useState } from "react";
import { useLocation, useRoute } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Plus, Trash2, GripVertical, Upload, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

type FieldType =
  | "short_text"
  | "long_text"
  | "email"
  | "number"
  | "single_select"
  | "multi_select"
  | "checkbox";

type FormField = {
  id: string;
  label: string;
  type: FieldType;
  required: boolean;
  options?: string[];
};

type FormRow = {
  id: string;
  title: string;
  description: string;
  coverObjectPath: string | null;
  fields: FormField[];
  createdAt: string;
  updatedAt: string;
};

type Submission = {
  id: string;
  formId: string;
  data: Record<string, unknown>;
  submitterEmail: string | null;
  submittedAt: string;
};

const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  short_text: "Short text",
  long_text: "Long text",
  email: "Email",
  number: "Number",
  single_select: "Single-select",
  multi_select: "Multi-select",
  checkbox: "Checkbox",
};

function newId() {
  return `f_${Math.random().toString(36).slice(2, 10)}`;
}

function coverSrc(path: string | null): string | null {
  if (!path) return null;
  return `/api/storage${path}`;
}

async function uploadCover(file: File): Promise<string> {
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
  return objectPath;
}

export function FormDetailPage() {
  const [, navigate] = useLocation();
  const [matchExisting, paramsExisting] = useRoute("/forms/:id");
  const formId = matchExisting && paramsExisting?.id !== "new" ? paramsExisting!.id : null;
  const isNew = !formId;
  const { toast } = useToast();
  const qc = useQueryClient();

  const [tab, setTab] = useState<"form" | "data">("form");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [coverObjectPath, setCoverObjectPath] = useState<string | null>(null);
  const [fields, setFields] = useState<FormField[]>([]);
  const [uploadingCover, setUploadingCover] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragField, setDragField] = useState<string | null>(null);
  const [dragOverField, setDragOverField] = useState<string | null>(null);

  const formQuery = useQuery<FormRow>({
    queryKey: [`/api/admin/forms/${formId}`],
    enabled: !!formId,
    queryFn: async () => {
      const res = await fetch(`/api/admin/forms/${formId}`, { credentials: "include" });
      if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
      return res.json();
    },
  });

  useEffect(() => {
    if (formQuery.data) {
      setTitle(formQuery.data.title ?? "");
      setDescription(formQuery.data.description ?? "");
      setCoverObjectPath(formQuery.data.coverObjectPath ?? null);
      setFields(Array.isArray(formQuery.data.fields) ? formQuery.data.fields : []);
    }
  }, [formQuery.data]);

  const submissionsQuery = useQuery<Submission[]>({
    queryKey: [`/api/admin/forms/${formId}/submissions`],
    enabled: !!formId && tab === "data",
    queryFn: async () => {
      const res = await fetch(`/api/admin/forms/${formId}/submissions`, { credentials: "include" });
      if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
      return res.json();
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = { title, description, coverObjectPath, fields };
      const url = isNew ? "/api/admin/forms" : `/api/admin/forms/${formId}`;
      const method = isNew ? "POST" : "PATCH";
      const res = await fetch(url, {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
      return res.json() as Promise<FormRow>;
    },
    onSuccess: (saved) => {
      qc.invalidateQueries({ queryKey: ["/api/admin/forms"] });
      toast({ title: "Saved", description: "Form saved." });
      if (isNew) navigate(`/forms/${saved.id}`);
      else qc.invalidateQueries({ queryKey: [`/api/admin/forms/${formId}`] });
    },
    onError: (err) =>
      toast({ title: "Save failed", description: String(err), variant: "destructive" }),
  });

  const deleteFormMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/admin/forms/${formId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/admin/forms"] });
      navigate("/forms");
    },
  });

  const deleteSubmissionMutation = useMutation({
    mutationFn: async (submissionId: string) => {
      const res = await fetch(`/api/admin/forms/${formId}/submissions/${submissionId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [`/api/admin/forms/${formId}/submissions`] });
      qc.invalidateQueries({ queryKey: ["/api/admin/forms"] });
    },
  });

  function addField() {
    setFields((prev) => [
      ...prev,
      { id: newId(), label: "Untitled question", type: "short_text", required: false },
    ]);
  }
  function updateField(id: string, patch: Partial<FormField>) {
    setFields((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  }
  function removeField(id: string) {
    setFields((prev) => prev.filter((f) => f.id !== id));
  }

  function handleFieldDragEnd() {
    if (!dragField || !dragOverField || dragField === dragOverField) {
      setDragField(null);
      setDragOverField(null);
      return;
    }
    setFields((prev) => {
      const from = prev.findIndex((f) => f.id === dragField);
      const to = prev.findIndex((f) => f.id === dragOverField);
      if (from === -1 || to === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    setDragField(null);
    setDragOverField(null);
  }

  async function onCoverFile(file: File) {
    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please choose an image.", variant: "destructive" });
      return;
    }
    setUploadingCover(true);
    try {
      const objectPath = await uploadCover(file);
      setCoverObjectPath(objectPath);
    } catch (err) {
      toast({ title: "Upload failed", description: String(err), variant: "destructive" });
    } finally {
      setUploadingCover(false);
    }
  }

  const cover = coverSrc(coverObjectPath);

  if (!isNew && formQuery.error) {
    const msg = formQuery.error instanceof Error ? formQuery.error.message : "";
    const isMissing = msg.startsWith("404");
    return (
      <div className="flex-1 overflow-y-auto p-8">
        <button
          onClick={() => navigate("/forms")}
          data-testid="button-back"
          className="text-zinc-400 hover:text-white mb-4 inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to forms
        </button>
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-red-200">
          {isMissing
            ? "This form no longer exists or has been deleted."
            : `Could not load form: ${msg || "Unknown error"}`}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/forms")}
            data-testid="button-back"
            className="text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-white text-2xl font-bold">
              {isNew ? "New form" : title || "Untitled form"}
            </h1>
            <p className="text-zinc-500 text-sm">
              {isNew ? "Build your form and save it to start collecting submissions." : "Edit the form schema or view submissions."}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!isNew && (
            <Button
              variant="destructive"
              onClick={() => {
                if (confirm("Delete this form and all its submissions?")) {
                  deleteFormMutation.mutate();
                }
              }}
              data-testid="button-delete-form"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
          )}
          <Button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending || !title.trim()}
            data-testid="button-save-form"
            className="bg-white text-black hover:bg-zinc-200"
          >
            <Save className="w-4 h-4 mr-2" />
            {saveMutation.isPending ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as "form" | "data")}>
        <TabsList className="bg-zinc-900 border border-white/10">
          <TabsTrigger value="form" data-testid="tab-form">Form</TabsTrigger>
          <TabsTrigger value="data" disabled={isNew} data-testid="tab-data">
            Form Data
          </TabsTrigger>
        </TabsList>

        <TabsContent value="form" className="mt-6 space-y-6">
          <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6 space-y-4">
            <div>
              <Label className="text-zinc-300">Title</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Form title"
                data-testid="input-title"
                className="bg-zinc-800 border-white/10 text-white mt-1"
              />
            </div>
            <div>
              <Label className="text-zinc-300">Cover image</Label>
              <div className="mt-1 flex items-center gap-4">
                <div className="w-24 h-24 rounded-lg bg-zinc-800 border border-white/10 overflow-hidden flex items-center justify-center">
                  {cover ? (
                    <img src={cover} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-zinc-600 text-xs">No image</span>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingCover}
                    data-testid="button-upload-cover"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {uploadingCover ? "Uploading…" : cover ? "Replace" : "Upload"}
                  </Button>
                  {cover && (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setCoverObjectPath(null)}
                      data-testid="button-remove-cover"
                    >
                      Remove
                    </Button>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onCoverFile(f);
                    e.target.value = "";
                  }}
                />
              </div>
            </div>
            <div>
              <Label className="text-zinc-300">Description</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional description"
                data-testid="input-description"
                className="bg-zinc-800 border-white/10 text-white mt-1"
              />
            </div>
          </div>

          <div className="bg-zinc-900 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-semibold">Fields</h2>
              <Button
                onClick={addField}
                variant="outline"
                size="sm"
                data-testid="button-add-field"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add field
              </Button>
            </div>

            {fields.length === 0 ? (
              <p className="text-zinc-500 text-sm py-4 text-center">
                No fields yet. Click "Add field" to start.
              </p>
            ) : (
              <div className="space-y-3">
                {fields.map((field) => {
                  const needsOptions =
                    field.type === "single_select" || field.type === "multi_select";
                  return (
                    <div
                      key={field.id}
                      draggable
                      onDragStart={() => setDragField(field.id)}
                      onDragEnter={() => {
                        if (field.id !== dragField) setDragOverField(field.id);
                      }}
                      onDragOver={(e) => e.preventDefault()}
                      onDragEnd={handleFieldDragEnd}
                      data-testid={`field-row-${field.id}`}
                      className={`bg-zinc-950 border rounded-xl p-4 ${
                        dragOverField === field.id ? "border-white/40" : "border-white/10"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <GripVertical className="w-4 h-4 text-zinc-600 mt-3 cursor-move" />
                        <div className="flex-1 grid grid-cols-12 gap-3">
                          <div className="col-span-6">
                            <Label className="text-zinc-500 text-xs">Label</Label>
                            <Input
                              value={field.label}
                              onChange={(e) => updateField(field.id, { label: e.target.value })}
                              className="bg-zinc-800 border-white/10 text-white mt-1"
                            />
                          </div>
                          <div className="col-span-4">
                            <Label className="text-zinc-500 text-xs">Type</Label>
                            <Select
                              value={field.type}
                              onValueChange={(v) =>
                                updateField(field.id, {
                                  type: v as FieldType,
                                  options:
                                    v === "single_select" || v === "multi_select"
                                      ? field.options ?? []
                                      : undefined,
                                })
                              }
                            >
                              <SelectTrigger className="bg-zinc-800 border-white/10 text-white mt-1">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {(Object.keys(FIELD_TYPE_LABELS) as FieldType[]).map((t) => (
                                  <SelectItem key={t} value={t}>
                                    {FIELD_TYPE_LABELS[t]}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="col-span-2 flex flex-col">
                            <Label className="text-zinc-500 text-xs">Required</Label>
                            <div className="mt-2">
                              <Switch
                                checked={field.required}
                                onCheckedChange={(c) => updateField(field.id, { required: c })}
                              />
                            </div>
                          </div>
                          {needsOptions && (
                            <div className="col-span-12">
                              <Label className="text-zinc-500 text-xs">
                                Options (one per line)
                              </Label>
                              <Textarea
                                value={(field.options ?? []).join("\n")}
                                onChange={(e) =>
                                  updateField(field.id, {
                                    options: e.target.value
                                      .split("\n")
                                      .map((s) => s.trim())
                                      .filter(Boolean),
                                  })
                                }
                                className="bg-zinc-800 border-white/10 text-white mt-1"
                                rows={3}
                              />
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeField(field.id)}
                          className="text-zinc-500 hover:text-red-400 mt-3"
                          data-testid={`button-remove-field-${field.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="data" className="mt-6">
          {submissionsQuery.isLoading ? (
            <p className="text-zinc-500">Loading submissions…</p>
          ) : submissionsQuery.error ? (
            <p className="text-red-400 text-sm">
              Could not load: {String(submissionsQuery.error)}
            </p>
          ) : (submissionsQuery.data ?? []).length === 0 ? (
            <div className="bg-zinc-900 border border-white/10 rounded-2xl p-8 text-center text-zinc-500">
              No submissions yet.
            </div>
          ) : (
            <div className="bg-zinc-900 border border-white/10 rounded-2xl overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-zinc-950 border-b border-white/10">
                  <tr>
                    <th className="text-left px-4 py-3 text-zinc-400 font-medium">Submitted</th>
                    {fields.map((f) => (
                      <th key={f.id} className="text-left px-4 py-3 text-zinc-400 font-medium">
                        {f.label}
                      </th>
                    ))}
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {(submissionsQuery.data ?? []).map((sub) => (
                    <tr key={sub.id} className="border-t border-white/5">
                      <td className="px-4 py-3 text-zinc-400 whitespace-nowrap">
                        {new Date(sub.submittedAt).toLocaleString()}
                      </td>
                      {fields.map((f) => {
                        const v = sub.data?.[f.id];
                        let display: string;
                        if (v === null || v === undefined || v === "") display = "—";
                        else if (Array.isArray(v)) display = v.join(", ");
                        else if (typeof v === "boolean") display = v ? "Yes" : "No";
                        else display = String(v);
                        return (
                          <td key={f.id} className="px-4 py-3 text-zinc-200 max-w-[240px] truncate">
                            {display}
                          </td>
                        );
                      })}
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => {
                            if (confirm("Delete this submission?")) {
                              deleteSubmissionMutation.mutate(sub.id);
                            }
                          }}
                          disabled={deleteSubmissionMutation.isPending}
                          className="text-red-400 hover:text-red-300 text-xs font-medium"
                          data-testid={`button-delete-submission-${sub.id}`}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
