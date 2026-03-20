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
    <section className="flex flex-col items-center gap-12 p-24 self-stretch w-full bg-[#1a1a1a]">
      <h2 className="self-stretch font-semibold text-[#f9f9f9] text-5xl text-center tracking-[0] leading-[normal]">
        Ready for Web Summit 2025?
      </h2>

      <div className="flex items-stretch gap-6 self-stretch w-full">
        {cards.map((card, index) => (
          <Card
            key={index}
            className="flex flex-col min-w-[300px] flex-1 rounded-[18px] border border-solid border-[#eaeaea] bg-transparent p-0 transition-all duration-200 hover:scale-[1.02] hover:border-white/50 hover:shadow-[0_0_20px_rgba(255,255,255,0.1)]"
          >
            <CardContent className="flex flex-col items-center justify-between flex-1 w-full h-full p-6 gap-4">
              <p className="self-stretch font-semibold text-[#f9f9f9] text-2xl text-center tracking-[0] leading-[normal]">
                {card.title}
              </p>
              <Button
                variant="outline"
                className="h-auto self-stretch w-full rounded-[40px] border border-solid border-[#f9f9f9] bg-transparent px-8 py-4 font-normal text-[#f9f9f9] text-lg tracking-[0] leading-[normal] hover:bg-white/10 hover:text-[#f9f9f9]"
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
