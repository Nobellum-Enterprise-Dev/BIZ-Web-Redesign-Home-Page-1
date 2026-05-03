import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

const DEFAULT = {
  heading: "Stay in The Zone",
  description:
    "Get exclusive updates, success stories, and early access to our events right in your inbox.",
  buttonLabel: "JOIN NOW",
};

type Status = "idle" | "loading" | "success" | "error";

export const WebSummitEventSection = (): React.ReactElement => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }, []);

  const { data } = useQuery<typeof DEFAULT>({
    queryKey: ["/api/content/webSummitEvent"],
    staleTime: 30000,
  });

  const content = data ?? DEFAULT;

  const handleSubscribe = async () => {
    if (!email.trim()) {
      setStatus("error");
      setMessage("Please enter your email address.");
      return;
    }

    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const json = (await res.json()) as { success?: boolean; message?: string };

      if (res.ok && json.success) {
        setStatus("success");
        setMessage("You're in! Check your inbox for updates.");
        setEmail("");
      } else {
        setStatus("error");
        setMessage(json.message ?? "Something went wrong. Please try again.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Please check your connection and try again.");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") void handleSubscribe();
  };

  return (
    <section data-section="webSummitEvent" className="flex flex-col items-center w-full px-[50px] py-[60px]">
      <div className="relative flex flex-col w-full items-center justify-center gap-2.5 px-8 py-16 rounded-[18px] border-2 border-solid border-gray-700 min-h-[486px] overflow-hidden">

        <motion.div
          className="absolute inset-0"
          style={{
            backgroundImage: `url(/figmaAssets/hero-bg.png)`,
            backgroundPosition: "center",
            backgroundSize: "cover",
          }}
          animate={prefersReducedMotion ? {} : {
            scale: [1, 1.05, 1],
            y: [0, -10, 0],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />

        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 100%),
              linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%),
              linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.55) 35%, rgba(0,0,0,0.55) 65%, rgba(0,0,0,0) 100%)
            `,
          }}
        />

        <div className="relative z-10 flex flex-col w-full max-w-[672px] items-center justify-center gap-7">
          <h2
            data-editable="text"
            data-field="heading"
            className="self-stretch font-bold text-white text-4xl text-center tracking-[-1.40px] leading-9 whitespace-nowrap"
          >
            {content.heading}
          </h2>

          <p
            data-editable="text"
            data-field="description"
            className="self-stretch font-normal text-gray-300 text-lg text-center tracking-[0] leading-[1.5]"
          >
            {content.description}
          </p>

          {status === "success" ? (
            <div className="flex items-center justify-center w-full">
              <p className="text-green-400 font-medium text-base text-center">{message}</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 w-full">
              <div className="flex items-center justify-center gap-4 w-full">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  aria-label="Email address for newsletter signup"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === "error") setStatus("idle");
                  }}
                  onKeyDown={handleKeyDown}
                  disabled={status === "loading"}
                  className="w-[254px] h-[54px] bg-white rounded-lg border border-solid border-gray-200 font-normal text-[#adaebc] text-lg tracking-[0] leading-7 placeholder:text-[#adaebc] placeholder:text-lg"
                />

                <Button
                  className="w-32 h-[54px] rounded-lg bg-gray-800 hover:bg-gray-700 border-0 font-medium text-white text-base text-center tracking-[0] leading-normal whitespace-nowrap disabled:opacity-60"
                  onClick={() => void handleSubscribe()}
                  disabled={status === "loading"}
                >
                  {status === "loading" ? "..." : content.buttonLabel}
                </Button>
              </div>
              {status === "error" && message && (
                <p className="text-red-400 text-sm text-center">{message}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
