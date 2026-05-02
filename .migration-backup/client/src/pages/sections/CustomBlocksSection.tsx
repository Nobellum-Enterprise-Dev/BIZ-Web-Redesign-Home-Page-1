import { useQuery } from "@tanstack/react-query";

type CustomBlock = {
  id: string;
  type: "text" | "button" | "image";
  afterSection: string | null;
  html: string;
};

type CustomBlocksContent = {
  blocks: CustomBlock[];
};

type CustomBlocksSectionProps = {
  /** The data-section key of the section immediately before where blocks should render.
   *  Pass null (or the sentinel "null") to render blocks inserted before the very first section. */
  afterSection: string | null;
};

/**
 * Sanitize HTML from custom blocks before rendering.
 * Allows a strict allowlist of tags and attributes.
 */
function sanitizeBlockHtml(html: string): string {
  const template = document.createElement("template");
  template.innerHTML = html;
  const root = template.content;

  const ALLOWED_TAGS = new Set([
    "section", "div", "p", "h1", "h2", "h3", "h4", "h5", "h6",
    "a", "span", "strong", "em", "br", "ul", "ol", "li", "img",
  ]);

  const ALLOWED_ATTRS = new Set([
    "class", "style", "href", "src", "alt", "title",
    "data-section", "data-custom-block", "data-editable", "data-field",
    "width", "height", "target", "rel",
  ]);

  function clean(node: Node) {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as Element;
        const tag = el.tagName.toLowerCase();
        if (!ALLOWED_TAGS.has(tag)) {
          const text = document.createTextNode(el.textContent ?? "");
          node.replaceChild(text, el);
          continue;
        }
        const attrs = Array.from(el.attributes);
        for (const attr of attrs) {
          if (!ALLOWED_ATTRS.has(attr.name.toLowerCase())) {
            el.removeAttribute(attr.name);
          }
        }
        const href = el.getAttribute("href");
        if (href && /^\s*javascript:/i.test(href)) el.removeAttribute("href");
        const src = el.getAttribute("src");
        if (src && /^\s*javascript:/i.test(src)) el.removeAttribute("src");
        clean(el);
      } else if (child.nodeType === Node.COMMENT_NODE) {
        node.removeChild(child);
      }
    }
  }

  clean(root);
  const div = document.createElement("div");
  div.appendChild(root.cloneNode(true));
  return div.innerHTML;
}

export function CustomBlocksSection({ afterSection }: CustomBlocksSectionProps) {
  const { data } = useQuery<CustomBlocksContent>({
    queryKey: ["/api/content/customBlocks"],
    staleTime: 30000,
  });

  const blocks = (data?.blocks ?? []).filter((b) => b.afterSection === afterSection);
  if (blocks.length === 0) return null;

  return (
    <>
      {blocks.map((block) => (
        <div
          key={block.id}
          dangerouslySetInnerHTML={{ __html: sanitizeBlockHtml(block.html) }}
          className="w-full"
        />
      ))}
    </>
  );
}
