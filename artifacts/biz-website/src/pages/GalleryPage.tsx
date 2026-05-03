import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { X, ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";
import { HeroSection } from "./sections/HeroSection";
type GalleryImage = { id: string; filename: string; objectPath: string | null; alt: string; caption: string; sortOrder: number; uploadedAt: Date };

const FALLBACK_IMAGES = [
  {
    src: "/figmaAssets/main-poster-png.png",
    alt: "BIZ Web Summit 2024 — Main Poster",
    caption: "Web Summit 2024",
    span: "col-span-2 row-span-2",
  },
  { src: "/figmaAssets/about-team-bea.png", alt: "BEA — Black Entrepreneurship Alliance", caption: "Black Entrepreneurship Alliance", span: "" },
  { src: "/figmaAssets/about-team-nobellum.png", alt: "Nobellum team", caption: "Nobellum", span: "" },
  { src: "/figmaAssets/section.png", alt: "BIZ community event", caption: "Community Event", span: "" },
  { src: "/figmaAssets/section-1.png", alt: "BIZ innovation session", caption: "Innovation Session", span: "" },
  { src: "/figmaAssets/about-section-mission.png", alt: "Our Mission — BIZ event", caption: "Our Mission", span: "" },
  { src: "/figmaAssets/about-team-fbc.png", alt: "Federation of Black Canadians", caption: "Federation of Black Canadians", span: "" },
  { src: "/figmaAssets/about-section-vision.png", alt: "Our Vision — BIZ", caption: "Our Vision", span: "" },
  { src: "/figmaAssets/about-team-bfn.png", alt: "Black Founders Network", caption: "Black Founders Network", span: "" },
  { src: "/figmaAssets/about-section-values-left.png", alt: "BIZ community gathering", caption: "Community Gathering", span: "" },
  { src: "/figmaAssets/about-section-values-right.png", alt: "BIZ innovation showcase", caption: "Innovation Showcase", span: "" },
  { src: "/figmaAssets/hero-background.jpg", alt: "BIZ — Black Innovation Zone", caption: "Black Innovation Zone", span: "col-span-2" },
];

type DisplayImage = { src: string; alt: string; caption: string; span: string };

export const GalleryPage = (): React.ReactElement => {
  const [lightbox, setLightbox] = useState<number | null>(null);

  const { data: dbImages, isLoading } = useQuery<GalleryImage[]>({
    queryKey: ["/api/gallery"],
    staleTime: 30000,
  });

  // Use DB images if any exist, otherwise fall back to hardcoded images
  const images: DisplayImage[] =
    dbImages && dbImages.length > 0
      ? dbImages
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((img, i) => ({
            src: img.objectPath ? `/api/storage${img.objectPath}` : `/api/uploads/${img.filename}`,
            alt: img.alt || img.filename,
            caption: img.caption || "",
            span: i === 0 ? "col-span-2 row-span-2" : i === dbImages.length - 1 ? "col-span-2" : "",
          }))
      : FALLBACK_IMAGES;

  const closeLightbox = () => setLightbox(null);
  const prev = () => setLightbox((i) => (i === null ? null : (i - 1 + images.length) % images.length));
  const next = () => setLightbox((i) => (i === null ? null : (i + 1) % images.length));

  return (
    <div className="flex flex-col w-full bg-black min-h-screen">
      <HeroSection />

      <section className="w-full pt-28 pb-16 flex flex-col items-center justify-center text-center gap-4 px-6 border-b border-white/5">
        <div className="inline-flex items-center bg-zinc-800 rounded px-3 py-1 mb-2">
          <span className="font-semibold text-zinc-200 text-xs tracking-widest uppercase">Media</span>
        </div>
        <h1 className="font-extrabold text-white text-5xl md:text-6xl tracking-tight">Gallery</h1>
        <p className="text-zinc-400 text-lg max-w-xl leading-relaxed">
          Moments from BIZ events, summits, and community gatherings across Canada and beyond.
        </p>
      </section>

      <section className="w-full px-4 sm:px-8 lg:px-16 py-12 max-w-[1400px] mx-auto">
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 auto-rows-[220px] gap-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-xl bg-zinc-800 animate-pulse" />
            ))}
          </div>
        ) : images.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <ImageIcon className="w-12 h-12 text-zinc-700" />
            <p className="text-zinc-500 text-center">No gallery images yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 auto-rows-[220px] gap-3">
            {images.map((img, i) => (
              <button
                key={`${img.src}-${i}`}
                onClick={() => setLightbox(i)}
                data-testid={`gallery-item-${i}`}
                className={`group relative overflow-hidden rounded-xl bg-zinc-900 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${img.span}`}
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                  <span className="text-white text-sm font-medium">{img.caption}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {lightbox !== null && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center" onClick={closeLightbox}>
          <button className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors z-10" onClick={closeLightbox} aria-label="Close">
            <X className="w-8 h-8" />
          </button>
          <button className="absolute left-4 text-white/70 hover:text-white transition-colors z-10 p-2" onClick={(e) => { e.stopPropagation(); prev(); }} aria-label="Previous">
            <ChevronLeft className="w-9 h-9" />
          </button>
          <div className="max-w-5xl max-h-[85vh] w-full px-16 flex flex-col items-center gap-4" onClick={(e) => e.stopPropagation()}>
            <img src={images[lightbox].src} alt={images[lightbox].alt} className="max-h-[78vh] max-w-full object-contain rounded-xl shadow-2xl" />
            <p className="text-zinc-400 text-sm">{images[lightbox].caption}</p>
          </div>
          <button className="absolute right-4 text-white/70 hover:text-white transition-colors z-10 p-2" onClick={(e) => { e.stopPropagation(); next(); }} aria-label="Next">
            <ChevronRight className="w-9 h-9" />
          </button>
          <div className="absolute bottom-4 text-zinc-500 text-sm">{lightbox + 1} / {images.length}</div>
        </div>
      )}
    </div>
  );
};
