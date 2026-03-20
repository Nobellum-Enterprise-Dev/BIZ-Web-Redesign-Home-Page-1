import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const cards = [
  {
    title: (
      <>
        Volunteer For
        <br /> Web Summit 2025
      </>
    ),
    buttonLabel: "Volunteer With Us",
  },
  {
    title: (
      <>
        Get Your <br />
        Web Summit Ticket
      </>
    ),
    buttonLabel: "Get Your Tickets",
  },
  {
    title: (
      <>
        Partner with Us for <br />
        Web Summit 2025
      </>
    ),
    buttonLabel: "Partner With Us",
  },
];

export const PartnershipCallSection = (): JSX.Element => {
  return (
    <section className="flex flex-col items-center gap-12 px-24 py-20 self-stretch w-full bg-zinc-950">
      <div className="flex flex-col items-center gap-3">
        <span className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
          Get Involved
        </span>
        <h2 className="self-stretch font-semibold text-white text-5xl text-center tracking-tight leading-tight">
          Ready for Web Summit 2025?
        </h2>
      </div>

      <div className="flex items-stretch gap-6 self-stretch w-full">
        {cards.map((card, index) => (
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
