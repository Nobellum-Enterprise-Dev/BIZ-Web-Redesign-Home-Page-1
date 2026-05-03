import { useRef, useEffect, useState, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Save, Upload, Type, Image as ImageIcon, MousePointerClick, ArrowUp, ArrowDown } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type CustomBlock = {
  id: string;
  type: "text" | "button" | "image";
  afterSection: string | null;
  html: string;
};

type InsertMessage = { type: "INSERT_SECTION"; targetSection: string | null; position: "above" | "below" };
type ContentEditMessage = { type: "CONTENT_EDIT"; sectionKey: string; field: string; value: string };
type InsertBlockMessage = { type: "INSERT_BLOCK"; afterSection: string | null; blockType: string; blockId: string; html: string };

type EditorMessage = InsertMessage | ContentEditMessage | InsertBlockMessage;

export function AdminWebEditor() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { toast } = useToast();
  const [insertModalOpen, setInsertModalOpen] = useState(false);
  const [pendingTarget, setPendingTarget] = useState<{ section: string | null; position: "above" | "below" }>({ section: null, position: "below" });
  // pendingEdits: accumulated local edits not yet saved to DB (key → merged data)
  const [pendingEdits, setPendingEdits] = useState<Map<string, object>>(new Map());

  const saveDraftMutation = useMutation({
    mutationFn: async () => {
      if (pendingEdits.size === 0) return { saved: 0 };
      const saves = Array.from(pendingEdits.entries()).map(([sectionKey, data]) =>
        apiRequest("PUT", `/api/admin/content/${sectionKey}`, data).then((r) => r.json())
      );
      await Promise.all(saves);
      return { saved: pendingEdits.size };
    },
    onSuccess: ({ saved }) => {
      setPendingEdits(new Map());
      toast({ title: "Draft Saved", description: `${saved} section(s) saved — click Publish All to go live.` });
    },
    onError: () => toast({ title: "Error", description: "Failed to save draft.", variant: "destructive" }),
  });

  const publishMutation = useMutation({
    mutationFn: async () => {
      // First flush any buffered pending edits to draft
      if (pendingEdits.size > 0) {
        const saves = Array.from(pendingEdits.entries()).map(([sectionKey, data]) =>
          apiRequest("PUT", `/api/admin/content/${sectionKey}`, data).then((r) => r.json())
        );
        await Promise.all(saves);
        setPendingEdits(new Map());
      }
      return apiRequest("POST", "/api/admin/publish-all").then((r) => r.json());
    },
    onSuccess: () => {
      toast({ title: "Published", description: "All changes are now live." });
      queryClient.invalidateQueries({ queryKey: ["/api/content"] });
      if (iframeRef.current) {
        const src = iframeRef.current.src;
        iframeRef.current.src = "";
        setTimeout(() => { if (iframeRef.current) iframeRef.current.src = src; }, 100);
      }
    },
    onError: () => toast({ title: "Error", description: "Failed to publish.", variant: "destructive" }),
  });

  const origin = typeof window !== "undefined" ? window.location.origin : "";

  const handleMessage = useCallback(
    (e: MessageEvent<EditorMessage>) => {
      if (e.origin !== origin) return;

      if (e.data?.type === "INSERT_SECTION") {
        setPendingTarget({ section: e.data.targetSection, position: e.data.position });
        setInsertModalOpen(true);
      } else if (e.data?.type === "CONTENT_EDIT") {
        const { sectionKey, field, value } = e.data;
        // If sectionKey looks like a custom block ID (starts with "block-"), update its HTML in customBlocks
        if (sectionKey.startsWith("block-")) {
          const iframe = iframeRef.current;
          const updatedHtml = iframe?.contentDocument
            ?.querySelector(`[data-section="${sectionKey}"]`)
            ?.outerHTML ?? null;
          if (updatedHtml) {
            fetch("/api/admin/content/customBlocks", { credentials: "include" })
              .then((r) => r.json())
              .then((current: { blocks?: CustomBlock[] }) => {
                const blocks: CustomBlock[] = Array.isArray(current.blocks) ? current.blocks : [];
                const idx = blocks.findIndex((b) => b.id === sectionKey);
                if (idx !== -1) blocks[idx] = { ...blocks[idx], html: updatedHtml };
                return apiRequest("PUT", "/api/admin/content/customBlocks", { blocks });
              })
              .then(() => {
                toast({ title: "Block updated", description: `"${field}" saved. Publish All to go live.`, duration: 2500 });
              })
              .catch(() => {
                toast({ title: "Error", description: "Failed to update block.", variant: "destructive" });
              });
          }
        } else {
          // Buffer the edit locally; user must click Save Draft to persist to DB
          setPendingEdits((prev) => {
            const next = new Map(prev);
            const existing = (next.get(sectionKey) ?? {}) as Record<string, unknown>;
            next.set(sectionKey, { ...existing, [field]: value });
            return next;
          });
          toast({
            title: "Edit buffered",
            description: `"${field}" updated — click Save Draft to persist.`,
            duration: 2500,
          });
        }
      } else if (e.data?.type === "INSERT_BLOCK") {
        const { afterSection, blockType, blockId, html } = e.data;
        // Persist the block to draft immediately (structural addition)
        fetch("/api/admin/content/customBlocks", { credentials: "include" })
          .then((r) => r.json())
          .then((current: { blocks?: CustomBlock[] }) => {
            const blocks: CustomBlock[] = Array.isArray(current.blocks) ? current.blocks : [];
            blocks.push({ id: blockId, type: blockType as CustomBlock["type"], afterSection, html });
            return apiRequest("PUT", "/api/admin/content/customBlocks", { blocks });
          })
          .then(() => {
            toast({ title: "Block added as draft", description: "Publish All to make it visible on the site." });
          })
          .catch(() => {
            toast({ title: "Error", description: "Failed to save block.", variant: "destructive" });
          });
      }
    },
    [origin, toast]
  );

  useEffect(() => {
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [handleMessage]);

  function insertBlock(blockType: "text" | "button" | "image") {
    setInsertModalOpen(false);
    const iframe = iframeRef.current;
    if (!iframe?.contentDocument) {
      toast({ title: "Error", description: "Could not access the page editor.", variant: "destructive" });
      return;
    }

    const blockId = `block-${Date.now()}`;
    const { section: targetSection, position } = pendingTarget;

    let html = "";
    if (blockType === "text") {
      html = `<section data-section="${blockId}" data-custom-block="true" style="padding:60px 96px;background:#111;width:100%;box-sizing:border-box;"><h2 data-editable="text" data-field="heading" style="color:white;font-size:2rem;font-weight:700;margin-bottom:16px;cursor:text;">New Text Section</h2><p data-editable="text" data-field="description" style="color:#a1a1aa;font-size:1rem;line-height:1.6;cursor:text;">Click to edit this text.</p></section>`;
    } else if (blockType === "button") {
      html = `<section data-section="${blockId}" data-custom-block="true" style="padding:40px 96px;background:#0a0a0a;width:100%;box-sizing:border-box;display:flex;justify-content:center;"><a data-editable="text" data-field="label" href="#" style="display:inline-block;padding:14px 40px;background:white;color:black;font-weight:700;font-size:0.875rem;text-decoration:none;border-radius:999px;letter-spacing:0.05em;text-transform:uppercase;cursor:text;">Learn More</a></section>`;
    } else {
      html = `<section data-section="${blockId}" data-custom-block="true" style="padding:40px 96px;background:#0a0a0a;width:100%;box-sizing:border-box;display:flex;justify-content:center;"><div style="width:100%;max-width:800px;height:320px;background:#27272a;border-radius:16px;display:flex;align-items:center;justify-content:center;border:2px dashed rgba(255,255,255,0.1);"><p style="color:#52525b;font-size:0.875rem;">Image placeholder — replace via Gallery Manager</p></div></section>`;
    }

    const doc = iframe.contentDocument;
    const tempDiv = doc.createElement("div");
    tempDiv.innerHTML = html;
    const newSection = tempDiv.firstElementChild as HTMLElement | null;
    if (!newSection) return;

    // Determine insertion reference element and position
    const targetEl = targetSection ? doc.querySelector<HTMLElement>(`[data-section="${targetSection}"]`) : null;

    if (position === "above" && targetEl?.parentNode) {
      targetEl.parentNode.insertBefore(newSection, targetEl);
    } else if (position === "below" && targetEl?.parentNode) {
      targetEl.parentNode.insertBefore(newSection, targetEl.nextSibling);
    } else if (!targetEl) {
      const firstSection = doc.querySelector("[data-section]");
      firstSection?.parentNode?.insertBefore(newSection, firstSection);
    }

    // The afterSection for DB storage is always the section this block appears after
    const afterSection = position === "above"
      ? (targetEl ? getPreviousSectionKey(targetEl) : null)
      : targetSection;

    window.postMessage(
      { type: "INSERT_BLOCK", afterSection, blockType, blockId, html } satisfies InsertBlockMessage,
      origin
    );
  }

  function getPreviousSectionKey(el: HTMLElement): string | null {
    let prev = el.previousElementSibling as HTMLElement | null;
    while (prev) {
      if (prev.dataset.section) return prev.dataset.section;
      prev = prev.previousElementSibling as HTMLElement | null;
    }
    return null;
  }

  const hasPendingEdits = pendingEdits.size > 0;

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-white/10 bg-zinc-950 flex-shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-zinc-400 text-sm">Editing: Homepage</span>
          <span className="text-zinc-600 text-xs bg-zinc-800 px-2 py-0.5 rounded-full">Live Preview</span>
          {hasPendingEdits && (
            <span className="text-amber-400 text-xs bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/20">
              {pendingEdits.size} unsaved edit{pendingEdits.size > 1 ? "s" : ""}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            data-testid="button-save-draft"
            disabled={saveDraftMutation.isPending || !hasPendingEdits}
            onClick={() => saveDraftMutation.mutate()}
            className="border-white/20 text-white hover:bg-white/10 gap-2 disabled:opacity-40"
          >
            <Save className="w-4 h-4" />
            {saveDraftMutation.isPending ? "Saving…" : "Save Draft"}
          </Button>
          <Button
            size="sm"
            data-testid="button-publish"
            disabled={publishMutation.isPending}
            onClick={() => publishMutation.mutate()}
            className="bg-white text-black hover:bg-zinc-200 gap-2"
          >
            <Upload className="w-4 h-4" />
            {publishMutation.isPending ? "Publishing…" : "Publish All"}
          </Button>
        </div>
      </div>

      {/* Instructions banner */}
      <div className="flex items-center gap-6 px-6 py-2 bg-blue-950/40 border-b border-blue-500/20 text-xs text-blue-300 flex-shrink-0 flex-wrap">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-blue-400 inline-block" />
          Hover over a section — click <strong className="text-blue-200 mx-1">+</strong> to choose where to insert
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
          Click highlighted text to edit inline
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
          Edits buffer locally → Save Draft → Publish All to go live
        </span>
      </div>

      {/* iframe */}
      <div className="flex-1 relative overflow-hidden">
        <iframe
          ref={iframeRef}
          src="/"
          data-testid="iframe-web-editor"
          title="Homepage preview"
          className="w-full h-full border-0"
          onLoad={() => {
            const iframeDoc = iframeRef.current?.contentDocument;
            if (!iframeDoc) return;
            injectEditorScript(iframeDoc, origin);
          }}
        />
      </div>

      {/* Insert section modal */}
      <Dialog open={insertModalOpen} onOpenChange={setInsertModalOpen}>
        <DialogContent className="bg-zinc-900 border-white/10 text-white max-w-sm">
          <DialogHeader>
            <DialogTitle>Insert Section</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 pt-2">
            {/* Position selector */}
            <div className="flex flex-col gap-2">
              <p className="text-zinc-400 text-xs uppercase tracking-wider font-semibold">Position</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPendingTarget((t) => ({ ...t, position: "above" }))}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                    pendingTarget.position === "above"
                      ? "bg-blue-600 text-white"
                      : "bg-zinc-800 text-zinc-400 hover:text-white"
                  }`}
                >
                  <ArrowUp className="w-4 h-4" />
                  Insert Above
                </button>
                <button
                  onClick={() => setPendingTarget((t) => ({ ...t, position: "below" }))}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                    pendingTarget.position === "below"
                      ? "bg-blue-600 text-white"
                      : "bg-zinc-800 text-zinc-400 hover:text-white"
                  }`}
                >
                  <ArrowDown className="w-4 h-4" />
                  Insert Below
                </button>
              </div>
              {pendingTarget.section && (
                <p className="text-zinc-500 text-xs">
                  Target section: <span className="text-zinc-300 font-mono">{pendingTarget.section}</span>
                </p>
              )}
            </div>

            {/* Block type selector */}
            <div className="flex flex-col gap-2">
              <p className="text-zinc-400 text-xs uppercase tracking-wider font-semibold">Block Type</p>
              {(
                [
                  { type: "text" as const, icon: Type, label: "Text Block", desc: "Heading and paragraph" },
                  { type: "button" as const, icon: MousePointerClick, label: "Button", desc: "Call-to-action button" },
                  { type: "image" as const, icon: ImageIcon, label: "Image Block", desc: "Image placeholder" },
                ] as const
              ).map(({ type, icon: Icon, label, desc }) => (
                <button
                  key={type}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 transition-colors text-left"
                  onClick={() => insertBlock(type)}
                >
                  <Icon className="w-5 h-5 text-zinc-300 flex-shrink-0" />
                  <div>
                    <p className="text-white text-sm font-medium">{label}</p>
                    <p className="text-zinc-500 text-xs">{desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function injectEditorScript(doc: Document, parentOrigin: string) {
  try {
    if (doc.getElementById("__biz_admin_editor__")) return;

    const style = doc.createElement("style");
    style.id = "__biz_admin_editor_style__";
    style.textContent = `
      [data-section] { position: relative; }
      /* Between-section divider: horizontal blue line + centered + button */
      .biz-divider {
        position: absolute; left: 0; right: 0;
        height: 32px; bottom: -16px;
        display: flex; align-items: center; justify-content: center;
        z-index: 9999; opacity: 0; transition: opacity 0.15s;
        pointer-events: none;
      }
      [data-section]:hover > .biz-divider { opacity: 1; pointer-events: all; }
      .biz-divider::before {
        content: ''; position: absolute; left: 0; right: 0; top: 50%;
        height: 2px; background: #3b82f6; transform: translateY(-50%);
      }
      .biz-divider-btn {
        position: relative; z-index: 1;
        width: 28px; height: 28px; border-radius: 50%;
        background: #3b82f6; color: white; border: 2px solid #fff;
        display: flex; align-items: center; justify-content: center;
        font-size: 18px; line-height: 1; cursor: pointer;
        box-shadow: 0 2px 8px rgba(59,130,246,0.6);
        transition: transform 0.1s;
      }
      .biz-divider-btn:hover { transform: scale(1.15); }
      [data-editable="text"]:hover {
        outline: 2px solid #3b82f6; border-radius: 4px; cursor: text;
      }
      [contenteditable="true"] {
        outline: 2px solid #3b82f6 !important;
        background: rgba(59,130,246,0.06) !important;
        border-radius: 4px; min-width: 20px; min-height: 1em;
      }
      #biz-toolbar {
        position: fixed; z-index: 99999;
        background: #18181b; border: 1px solid rgba(255,255,255,0.15);
        border-radius: 8px; display: flex; gap: 2px; padding: 4px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.6);
      }
      #biz-toolbar button {
        padding: 4px 10px; border-radius: 4px; border: none;
        background: transparent; color: #d4d4d8; cursor: pointer;
        font-size: 13px; font-weight: 500;
      }
      #biz-toolbar button:hover { background: rgba(255,255,255,0.12); color: white; }
    `;
    doc.head.appendChild(style);

    const script = doc.createElement("script");
    script.id = "__biz_admin_editor__";
    script.textContent = `
      (function(PARENT_ORIGIN) {
        var toolbar = null;

        function getSectionKey(el) {
          var node = el;
          while (node && node !== document.body) {
            if (node.dataset && node.dataset.section) return node.dataset.section;
            node = node.parentElement;
          }
          return null;
        }

        function createToolbar() {
          if (toolbar) return toolbar;
          toolbar = document.createElement('div');
          toolbar.id = 'biz-toolbar';
          toolbar.style.display = 'none';
          function makeBtn(label, cmd) {
            var b = document.createElement('button');
            b.textContent = label;
            b.addEventListener('mousedown', function(e) {
              e.preventDefault();
              if (cmd === 'createLink') {
                var url = prompt('Enter URL:');
                if (url) document.execCommand('createLink', false, url);
              } else { document.execCommand(cmd, false, undefined); }
            });
            return b;
          }
          toolbar.appendChild(makeBtn('B', 'bold'));
          toolbar.appendChild(makeBtn('I', 'italic'));
          toolbar.appendChild(makeBtn('\\uD83D\\uDD17', 'createLink'));
          document.body.appendChild(toolbar);
          return toolbar;
        }

        function positionToolbar(el) {
          var tb = createToolbar();
          var rect = el.getBoundingClientRect();
          tb.style.display = 'flex';
          tb.style.top = Math.max(4, rect.top + window.scrollY - 44) + 'px';
          tb.style.left = rect.left + 'px';
        }

        function hideToolbar() { if (toolbar) toolbar.style.display = 'none'; }

        document.addEventListener('click', function(e) {
          var el = e.target;
          if (!el || !el.dataset) return;
          if (el.contentEditable === 'true') return;
          if (el.dataset.editable === 'text') {
            e.preventDefault(); e.stopPropagation();
            var sectionKey = getSectionKey(el);
            var field = el.dataset.field || 'text';
            var origValue = el.innerText.trim();
            el.contentEditable = 'true'; el.focus(); positionToolbar(el);
            function onBlur() {
              el.contentEditable = 'false'; hideToolbar();
              var newValue = el.innerText.trim();
              if (newValue !== origValue && sectionKey) {
                window.parent.postMessage({ type: 'CONTENT_EDIT', sectionKey: sectionKey, field: field, value: newValue }, PARENT_ORIGIN);
              }
              el.removeEventListener('blur', onBlur);
            }
            el.addEventListener('blur', onBlur);
          }
        });

        function addDividers() {
          var sections = Array.from(document.querySelectorAll('[data-section]'));
          sections.forEach(function(section) {
            if (section.querySelector('.biz-divider')) return;
            var divider = document.createElement('div');
            divider.className = 'biz-divider';
            var btn = document.createElement('button');
            btn.className = 'biz-divider-btn';
            btn.textContent = '+';
            btn.title = 'Insert section below';
            divider.appendChild(btn);
            section.appendChild(divider);
            btn.addEventListener('click', function(e) {
              e.stopPropagation(); e.preventDefault();
              window.parent.postMessage({
                type: 'INSERT_SECTION',
                targetSection: section.dataset.section || null,
                position: 'below'
              }, PARENT_ORIGIN);
            });
          });
        }

        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', function() { setTimeout(addDividers, 400); });
        } else {
          setTimeout(addDividers, 400);
        }
        // Watch the entire body subtree so dividers re-attach when wouter
        // swaps pages or sections via client-side navigation.
        var obs = new MutationObserver(function() { addDividers(); });
        obs.observe(document.body, { childList: true, subtree: true });

        // Also re-run after history navigation in the iframe (SPA routing).
        function onNav() { setTimeout(addDividers, 200); }
        var _push = history.pushState;
        var _replace = history.replaceState;
        history.pushState = function() { var r = _push.apply(this, arguments); onNav(); return r; };
        history.replaceState = function() { var r = _replace.apply(this, arguments); onNav(); return r; };
        window.addEventListener('popstate', onNav);
      })(${JSON.stringify(parentOrigin)});
    `;
    doc.body.appendChild(script);
  } catch {
    // silently ignore cross-origin errors
  }
}
