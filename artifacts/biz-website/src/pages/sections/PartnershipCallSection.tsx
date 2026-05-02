import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const DEFAULT = {
  badge: "Get Involved",
  heading: "Ready for Web Summit 2025?",
  cards: [
    { title: "Volunteer For Web Summit 2025", buttonLabel: "Volunteer With Us", href: "#" },
    { title: "Get Your Web Summit Ticket", buttonLabel: "Get Your Tickets", href: "#" },
    { title: "Partner with Us for Web Summit 2025", buttonLabel: "Partner With Us", href: "#" },
  ],
};

export const PartnershipCallSection = (): React.ReactElement => {
  const { data } = useQuery<typeof DEFAULT>({
    queryKey: ["/api/content/partnershipCall"],
    staleTime: 30000,
  });

  const content = data ?? DEFAULT;

  return (
    <section
      data-section="partnershipCall"
      className="flex flex-col items-center gap-12 px-24 py-20 self-stretch w-full bg-zinc-950"
    >
      <div className="flex flex-col items-center gap-3">
        <span
          data-editable="text"
          data-field="badge"
          className="text-xs font-semibold uppercase tracking-widest text-zinc-500"
        >
          {content.badge}
        </span>
        <h2
          data-editable="text"
          data-field="heading"
          className="self-stretch font-semibold text-white text-5xl text-center tracking-tight leading-tight"
        >
          {content.heading}
        </h2>
      </div>

      <div className="flex items-stretch gap-6 self-stretch w-full">
        {(content.cards ?? DEFAULT.cards).map((card, index) => (
          <Card
            key={index}
            className="group flex flex-col min-w-[300px] flex-1 rounded-2xl border border-white/10 bg-zinc-900 p-0 transition-all duration-300 hover:border-white/30 hover:bg-zinc-800 hover:shadow-[0_0_30px_rgba(255,255,255,0.05)]"
          >
            <CardContent className="flex flex-col items-center justify-between flex-1 w-full h-full p-8 gap-8">
              <p className="self-stretch font-semibold text-white text-2xl text-center leading-snug">
                {card.title}
              </p>
              <Button
                variant="outline"
                onClick={() => card.href && window.open(card.href, "_blank")}
                className="h-auto self-stretch w-full rounded-full border border-white/30 bg-transparent px-8 py-3.5 font-medium text-white text-base leading-normal hover:bg-white hover:text-black transition-all duration-200"
              >
                {card.buttonLabel}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};
