const socialLinks = [
  { label: "Instagram", href: "#" },
  { label: "Twitter", href: "#" },
  { label: "LinkedIn", href: "#" },
];

export const NewsletterSubscriptionSection = (): JSX.Element => {
  return (
    <footer className="w-full border-t border-white/10 bg-black">
      <div className="w-full max-w-7xl mx-auto px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Left: Logo + copyright */}
        <div className="flex items-center gap-4">
          <img
            src="/figmaAssets/back-innovation-zone-logo-png.png"
            alt="Black Innovation Zone logo"
            width={36}
            height={24}
            className="object-contain opacity-70"
          />
          <span className="font-normal text-zinc-500 text-sm">
            © 2025 Black Innovation Zone. All rights reserved.
          </span>
        </div>

        {/* Right: Social links */}
        <nav aria-label="Social media links" className="flex items-center gap-6">
          {socialLinks.map((link) => (
            <a
              key={link.label}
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
