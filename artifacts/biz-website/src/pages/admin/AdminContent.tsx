import { useEffect } from "react";
import { useForm, type Control, type FieldValues } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient, getQueryFn } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Save, Send, ChevronRight } from "lucide-react";
import { useState } from "react";

const SECTIONS = [
  { key: "introduction", label: "Introduction" },
  { key: "partnersShowcase", label: "Partners Showcase" },
  { key: "partnerLogos", label: "Partner Logos Banner" },
  { key: "servicesOverview", label: "Services Overview" },
  { key: "callToAction", label: "Call To Action" },
  { key: "partnershipCall", label: "Partnership Call" },
  { key: "webSummitEvent", label: "Web Summit Event" },
  { key: "newsletter", label: "Footer / Newsletter" },
];

// Per-section zod schemas
const introductionSchema = z.object({
  heading: z.string().min(1, "Required"),
  description: z.string().min(1, "Required"),
  ctaLabel: z.string(),
  ctaHref: z.string().url("Must be a valid URL").or(z.literal("")),
});

const partnersShowcaseSchema = z.object({
  heading: z.string().min(1, "Required"),
  description: z.string().min(1, "Required"),
  partnershipLabel: z.string(),
});

const partnerLogosSchema = z.object({
  heading: z.string().min(1, "Required"),
});

const servicesOverviewSchema = z.object({
  heading: z.string().min(1, "Required"),
});

const callToActionSchema = z.object({
  badge: z.string(),
  heading: z.string().min(1, "Required"),
  description: z.string(),
  primaryButtonLabel: z.string(),
  primaryButtonHref: z.string(),
  secondaryButtonLabel: z.string(),
  secondaryButtonHref: z.string(),
});

const partnershipCallSchema = z.object({
  badge: z.string(),
  heading: z.string().min(1, "Required"),
});

const webSummitEventSchema = z.object({
  heading: z.string().min(1, "Required"),
  description: z.string(),
  buttonLabel: z.string(),
});

const newsletterSchema = z.object({
  copyright: z.string(),
});

const SCHEMAS: Record<string, z.ZodTypeAny> = {
  introduction: introductionSchema,
  partnersShowcase: partnersShowcaseSchema,
  partnerLogos: partnerLogosSchema,
  servicesOverview: servicesOverviewSchema,
  callToAction: callToActionSchema,
  partnershipCall: partnershipCallSchema,
  webSummitEvent: webSummitEventSchema,
  newsletter: newsletterSchema,
};

type SectionEditorProps = { sectionKey: string };

function SectionEditor({ sectionKey }: SectionEditorProps) {
  const { toast } = useToast();

  const { data: content, isLoading } = useQuery<Record<string, unknown>>({
    queryKey: ["/api/admin/content", sectionKey],
    queryFn: getQueryFn({ on401: "throw" }),
  });

  // Also track nested arrays separately (not easily validated via zod for dynamic lists)
  const [nestedArrays, setNestedArrays] = useState<Record<string, Array<Record<string, string>>>>({});

  const schema = SCHEMAS[sectionKey] ?? z.object({});
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {},
  });

  // Reset form when data loads
  useEffect(() => {
    if (content) {
      form.reset(content as Record<string, string>);
      // Initialize nested arrays from content
      const arrays: Record<string, Array<Record<string, string>>> = {};
      for (const key of ["services", "cards", "socialLinks", "logos"]) {
        if (Array.isArray(content[key])) {
          arrays[key] = content[key] as Array<Record<string, string>>;
        }
      }
      setNestedArrays(arrays);
    }
  }, [content, form]);

  const saveMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      apiRequest("PUT", `/api/admin/content/${sectionKey}`, { ...data, ...nestedArrays }).then((r) => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/content", sectionKey] });
      toast({ title: "Draft Saved", description: `${sectionKey} saved as draft — click Publish to go live.` });
    },
    onError: () => toast({ title: "Error", description: "Failed to save.", variant: "destructive" }),
  });

  const publishMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      await apiRequest("PUT", `/api/admin/content/${sectionKey}`, { ...data, ...nestedArrays }).then((r) => r.json());
      return apiRequest("POST", `/api/admin/content/${sectionKey}/publish`).then((r) => r.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/content/${sectionKey}`] });
      toast({ title: "Published", description: `${sectionKey} is now live.` });
    },
    onError: () => toast({ title: "Error", description: "Failed to publish.", variant: "destructive" }),
  });

  function updateNestedArray(arrayField: string, index: number, subField: string, value: string) {
    setNestedArrays((prev) => {
      const arr = [...(prev[arrayField] ?? [])];
      arr[index] = { ...arr[index], [subField]: value };
      return { ...prev, [arrayField]: arr };
    });
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 animate-pulse">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-10 bg-zinc-800 rounded-lg" />
        ))}
      </div>
    );
  }

  const isDirty = form.formState.isDirty;

  const renderExtraFields = () => {
    switch (sectionKey) {
      case "partnerLogos":
        return (
          <div className="flex flex-col gap-4">
            <p className="text-zinc-400 text-sm font-medium">Partner Logos</p>
            <p className="text-zinc-500 text-xs">Edit the alt text and image path for each logo.</p>
            {(nestedArrays.logos ?? []).map((logo, i) => (
              <div key={i} className="bg-zinc-800/50 rounded-xl p-4 flex flex-col gap-3 border border-white/5">
                <div className="flex items-center gap-3">
                  <img src={logo.src} alt={logo.alt} className="w-12 h-12 object-cover rounded-lg bg-zinc-700 flex-shrink-0" />
                  <p className="text-zinc-300 text-xs uppercase tracking-wider font-semibold">Logo {i + 1}</p>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-zinc-400 text-xs">Image Path</span>
                  <Input value={logo.src ?? ""} onChange={(e) => updateNestedArray("logos", i, "src", e.target.value)} className="bg-zinc-800 border-white/10 text-white h-8 text-xs" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-zinc-400 text-xs">Alt Text</span>
                  <Input value={logo.alt ?? ""} onChange={(e) => updateNestedArray("logos", i, "alt", e.target.value)} className="bg-zinc-800 border-white/10 text-white h-8 text-xs" />
                </div>
              </div>
            ))}
          </div>
        );
      case "servicesOverview":
        return (
          <div className="flex flex-col gap-4">
            <p className="text-zinc-400 text-sm font-medium">Service Cards</p>
            {(nestedArrays.services ?? []).map((s, i) => (
              <div key={i} className="bg-zinc-800/50 rounded-xl p-4 flex flex-col gap-3 border border-white/5">
                <p className="text-zinc-300 text-xs uppercase tracking-wider font-semibold">Card {i + 1}</p>
                <div className="flex flex-col gap-1.5">
                  <span className="text-zinc-400 text-xs">Title</span>
                  <Input value={s.title ?? ""} onChange={(e) => updateNestedArray("services", i, "title", e.target.value)} className="bg-zinc-800 border-white/10 text-white h-8 text-xs" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-zinc-400 text-xs">Description</span>
                  <Textarea rows={2} value={s.description ?? ""} onChange={(e) => updateNestedArray("services", i, "description", e.target.value)} className="bg-zinc-800 border-white/10 text-white text-xs resize-none" />
                </div>
              </div>
            ))}
          </div>
        );
      case "partnershipCall":
        return (
          <div className="flex flex-col gap-4">
            <p className="text-zinc-400 text-sm font-medium">Partnership Cards</p>
            {(nestedArrays.cards ?? []).map((c, i) => (
              <div key={i} className="bg-zinc-800/50 rounded-xl p-4 flex flex-col gap-3 border border-white/5">
                <p className="text-zinc-300 text-xs uppercase tracking-wider font-semibold">Card {i + 1}</p>
                <div className="flex flex-col gap-1.5">
                  <span className="text-zinc-400 text-xs">Title</span>
                  <Input value={c.title ?? ""} onChange={(e) => updateNestedArray("cards", i, "title", e.target.value)} className="bg-zinc-800 border-white/10 text-white h-8 text-xs" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-zinc-400 text-xs">Button Label</span>
                  <Input value={c.buttonLabel ?? ""} onChange={(e) => updateNestedArray("cards", i, "buttonLabel", e.target.value)} className="bg-zinc-800 border-white/10 text-white h-8 text-xs" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-zinc-400 text-xs">Button URL</span>
                  <Input value={c.href ?? ""} onChange={(e) => updateNestedArray("cards", i, "href", e.target.value)} className="bg-zinc-800 border-white/10 text-white h-8 text-xs" />
                </div>
              </div>
            ))}
          </div>
        );
      case "newsletter":
        return (
          <div className="flex flex-col gap-4">
            <p className="text-zinc-400 text-sm font-medium">Social Links</p>
            {(nestedArrays.socialLinks ?? []).map((link, i) => (
              <div key={i} className="bg-zinc-800/50 rounded-xl p-4 flex flex-col gap-3 border border-white/5">
                <p className="text-zinc-300 text-xs uppercase tracking-wider font-semibold">Link {i + 1}</p>
                <div className="flex flex-col gap-1.5">
                  <span className="text-zinc-400 text-xs">Label</span>
                  <Input value={link.label ?? ""} onChange={(e) => updateNestedArray("socialLinks", i, "label", e.target.value)} className="bg-zinc-800 border-white/10 text-white h-8 text-xs" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-zinc-400 text-xs">URL</span>
                  <Input value={link.href ?? ""} onChange={(e) => updateNestedArray("socialLinks", i, "href", e.target.value)} className="bg-zinc-800 border-white/10 text-white h-8 text-xs" />
                </div>
              </div>
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  const renderSchemaFields = () => {
    switch (sectionKey) {
      case "introduction":
        return (
          <>
            <SchemaField control={form.control} name="heading" label="Heading" />
            <SchemaTextareaField control={form.control} name="description" label="Description" />
            <SchemaField control={form.control} name="ctaLabel" label="CTA Button Label" />
            <SchemaField control={form.control} name="ctaHref" label="CTA Button URL" />
          </>
        );
      case "partnersShowcase":
        return (
          <>
            <SchemaField control={form.control} name="heading" label="Heading" />
            <SchemaTextareaField control={form.control} name="description" label="Description" />
            <SchemaField control={form.control} name="partnershipLabel" label="Partnership Label" />
          </>
        );
      case "partnerLogos":
        return <SchemaField control={form.control} name="heading" label="Section Heading" />;
      case "servicesOverview":
        return <SchemaField control={form.control} name="heading" label="Section Heading" />;
      case "callToAction":
        return (
          <>
            <SchemaField control={form.control} name="badge" label="Badge Text" />
            <SchemaField control={form.control} name="heading" label="Heading" />
            <SchemaTextareaField control={form.control} name="description" label="Description" />
            <SchemaField control={form.control} name="primaryButtonLabel" label="Primary Button Label" />
            <SchemaField control={form.control} name="primaryButtonHref" label="Primary Button URL" />
            <SchemaField control={form.control} name="secondaryButtonLabel" label="Secondary Button Label" />
            <SchemaField control={form.control} name="secondaryButtonHref" label="Secondary Button URL" />
          </>
        );
      case "partnershipCall":
        return (
          <>
            <SchemaField control={form.control} name="badge" label="Badge Text" />
            <SchemaField control={form.control} name="heading" label="Heading" />
          </>
        );
      case "webSummitEvent":
        return (
          <>
            <SchemaField control={form.control} name="heading" label="Heading" />
            <SchemaTextareaField control={form.control} name="description" label="Description" />
            <SchemaField control={form.control} name="buttonLabel" label="Button Label" />
          </>
        );
      case "newsletter":
        return <SchemaField control={form.control} name="copyright" label="Copyright Text" />;
      default:
        return <p className="text-zinc-500 text-sm">No editable fields for this section.</p>;
    }
  };

  return (
    <Form {...form}>
      <form
        className="flex flex-col gap-6"
        onSubmit={form.handleSubmit((data) => saveMutation.mutate(data as Record<string, unknown>))}
      >
        {isDirty && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <span className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0" />
            <p className="text-amber-300 text-xs">Unsaved changes — click Save Draft or Publish Section.</p>
          </div>
        )}

        <div className="flex flex-col gap-5">
          {renderSchemaFields()}
          {renderExtraFields()}
        </div>

        <div className="flex items-center gap-3 pt-2 border-t border-white/10">
          <Button
            type="submit"
            variant="outline"
            data-testid={`button-save-draft-${sectionKey}`}
            disabled={saveMutation.isPending || (!isDirty)}
            className="border-white/20 text-white hover:bg-white/10 gap-2 disabled:opacity-40"
          >
            <Save className="w-4 h-4" />
            {saveMutation.isPending ? "Saving…" : "Save Draft"}
          </Button>
          <Button
            type="button"
            data-testid={`button-publish-${sectionKey}`}
            disabled={publishMutation.isPending}
            onClick={form.handleSubmit((data) => publishMutation.mutate(data as Record<string, unknown>))}
            className="bg-white text-black hover:bg-zinc-200 gap-2"
          >
            <Send className="w-4 h-4" />
            {publishMutation.isPending ? "Publishing…" : "Publish Section"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

function SchemaField({ control, name, label }: { control: Control<FieldValues, any>; name: string; label: string; }) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-zinc-400 text-xs">{label}</FormLabel>
          <FormControl>
            <Input
              {...field}
              value={String(field.value ?? "")}
              className="bg-zinc-800 border-white/10 text-white focus:border-white/30"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

function SchemaTextareaField({ control, name, label, rows = 3 }: { control: Control<FieldValues, any>; name: string; label: string; rows?: number }) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-zinc-400 text-xs">{label}</FormLabel>
          <FormControl>
            <Textarea
              {...field}
              value={String(field.value ?? "")}
              rows={rows}
              className="bg-zinc-800 border-white/10 text-white focus:border-white/30 resize-none"
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export function AdminContent() {
  const [selectedSection, setSelectedSection] = useState(SECTIONS[0].key);
  const selected = SECTIONS.find((s) => s.key === selectedSection);

  return (
    <div className="flex h-full overflow-hidden">
      {/* Sub-nav */}
      <div className="w-52 flex-shrink-0 border-r border-white/10 bg-zinc-950 overflow-y-auto">
        {SECTIONS.map((s) => (
          <button
            key={s.key}
            data-testid={`nav-section-${s.key}`}
            onClick={() => setSelectedSection(s.key)}
            className={`w-full flex items-center justify-between px-4 py-3 text-sm transition-colors text-left ${
              selectedSection === s.key
                ? "bg-white/10 text-white font-medium"
                : "text-zinc-400 hover:text-white hover:bg-white/5"
            }`}
          >
            {s.label}
            {selectedSection === s.key && <ChevronRight className="w-3.5 h-3.5" />}
          </button>
        ))}
      </div>

      {/* Editor panel */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-2xl mx-auto">
          <div className="mb-6">
            <h2 className="text-white text-xl font-bold">{selected?.label}</h2>
            <p className="text-zinc-500 text-sm mt-1">Edit the content for this section</p>
          </div>
          <SectionEditor key={selectedSection} sectionKey={selectedSection} />
        </div>
      </div>
    </div>
  );
}
