import React from "react";
import { useQuery } from "@tanstack/react-query";

const DEFAULT = {
  copyright: "© 2025 Black Innovation Zone. All rights reserved.",
  socialLinks: [
    { label: "Instagram", href: "#" },
    { label: "Twitter", href: "#" },
    { label: "LinkedIn", href: "#" },
  ],
};

export const NewsletterSubscriptionSection = (): React.ReactElement => {
  const { data } = useQuery<typeof DEFAULT>({
    queryKey: ["/api/content/newsletter"],
    staleTime: 30000,
  });

  const content = data ?? DEFAULT;

  return (
    <footer data-section="newsletter" className="w-full border-t border-white/10 bg-black">
      <div className="w-full max-w-7xl mx-auto px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src="/figmaAssets/back-innovation-zone-logo-png.png"
            alt="Black Innovation Zone logo"
            width={36}
            height={24}
            className="object-contain opacity-70"
          />
          <span
            data-editable="text"
            data-field="copyright"
            className="font-normal text-zinc-500 text-sm"
          >
            {content.copyright}
          </span>
        </div>

        <nav aria-label="Social media links" className="flex items-center gap-6">
          {(content.socialLinks ?? DEFAULT.socialLinks).map((link, i) => (
            <a
              key={i}
              href={link.href}
              className="font-medium text-zinc-500 text-sm tracking-wide hover:text-white transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
};
