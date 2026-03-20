import { Card, CardContent } from "@/components/ui/card";
import { Users, Lightbulb, TrendingUp } from "lucide-react";

const services = [
  {
    icon: Users,
    title: "Networking & Meetups",
    description:
      "Connect with industry leaders, investors, and fellow entrepreneurs at major conferences.",
  },
  {
    icon: Lightbulb,
    title: "Showcasing Innovation",
    description: "A platform to display groundbreaking ideas and businesses.",
  },
  {
    icon: TrendingUp,
    title: "Business & Tech Growth",
    description:
      "Access resources, mentorship, and funding opportunities tailored for Black entrepreneurs.",
  },
];

export const ServicesOverviewSection = (): JSX.Element => {
  return (
    <section className="flex flex-col items-start gap-12 p-24 self-stretch w-full bg-black">
      <h2 className="self-stretch font-semibold text-white text-[40px] text-center tracking-[0] leading-[normal]">
        What we do?
      </h2>

      <div className="flex items-start gap-8 self-stretch w-full">
        {services.map((service, index) => {
          const Icon = service.icon;
          return (
            <Card
              key={index}
              className="flex flex-col min-w-[200px] h-[291px] items-start justify-between p-8 flex-1 grow bg-[#0d0d0d] rounded-[18px] border-0 transition-all duration-200 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(255,255,255,0.1)] cursor-pointer"
            >
              <CardContent className="flex flex-col h-full items-start justify-between p-0 w-full">
                <Icon className="w-7 h-7 text-gray-400" />

                <h3 className="self-stretch font-semibold text-gray-200 text-xl tracking-[0] leading-[normal]">
                  {service.title}
                </h3>

                <p className="self-stretch font-normal text-[#ffffff80] text-lg tracking-[0] leading-[normal]">
                  {service.description}
                </p>

                <div className="flex items-center gap-2 self-stretch w-full">
                  <span className="font-medium text-gray-200 text-lg tracking-[0] leading-[normal]">
                    Learn More
                  </span>
                  <img
                    className="w-6 h-6"
                    alt="Arrow right"
                    src="/figmaAssets/phosphor-icons---arrowright.svg"
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
};
