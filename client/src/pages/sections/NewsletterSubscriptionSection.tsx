const socialLinks = [
  { label: "INSTAGRAM", href: "#" },
  { label: "TWITTER", href: "#" },
  { label: "LINKEDIN", href: "#" },
];

export const NewsletterSubscriptionSection = (): JSX.Element => {
  return (
    <footer className="w-full border-t border-gray-800">
      <div className="w-full px-20 py-[49px] flex items-center justify-between">
        {/* Copyright text */}
        <span className="[font-family:'Inter',Helvetica] font-normal text-gray-400 text-lg tracking-[0] leading-[18px] whitespace-nowrap">
          2024 Black Innovation Zone
        </span>

        {/* Social media links */}
        <nav className="flex items-center gap-8">
          {socialLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="[font-family:'Inter',Helvetica] font-medium text-gray-400 text-sm text-center tracking-[0] leading-normal whitespace-nowrap hover:text-gray-200 transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
};
