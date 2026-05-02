import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Lightbulb, TrendingUp, ArrowRight } from "lucide-react";

const ICON_MAP: Record<string, any> = { Users, Lightbulb, TrendingUp };

const DEFAULT = {
  heading: "What we do",
  services: [
    {
      icon: "Users",
      title: "Networking & Meetups",
      description: "Connect with industry leaders, investors, and fellow entrepreneurs at major conferences.",
    },
    {
      icon: "Lightbulb",
      title: "Showcasing Innovation",
      description: "A platform to display groundbreaking ideas and businesses.",
    },
    {
      icon: "TrendingUp",
      title: "Business & Tech Growth",
      description: "Access resources, mentorship, and funding opportunities tailored for Black entrepreneurs.",
    },
  ],
};

export const ServicesOverviewSection = (): React.ReactElement => {
  const { data } = useQuery<typeof DEFAULT>({
    queryKey: ["/api/content/servicesOverview"],
    staleTime: 30000,
  });

  const content = data ?? DEFAULT;

  return (
    <section
      data-section="servicesOverview"
      className="flex flex-col items-start gap-12 px-24 py-20 self-stretch w-full bg-black"
    >
      <h2
        data-editable="text"
        data-field="heading"
        className="self-stretch font-semibold text-white text-[40px] text-center tracking-tight leading-none"
      >
        {content.heading}
      </h2>

      <div className="flex items-stretch gap-6 self-stretch w-full">
        {(content.services ?? DEFAULT.services).map((service, index) => {
          const Icon = ICON_MAP[service.icon] ?? Users;
          return (
            <Card
              key={index}
              className="group flex flex-col min-w-[200px] flex-1 items-start justify-between p-8 bg-zinc-900 rounded-2xl border border-white/10 transition-all duration-300 hover:border-white/30 hover:bg-zinc-800 hover:shadow-[0_0_30px_rgba(255,255,255,0.05)] cursor-pointer"
            >
              <CardContent className="flex flex-col h-full items-start justify-between p-0 w-full gap-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-white/10">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex flex-col gap-3 flex-1">
                  <h3 className="font-semibold text-white text-xl leading-snug">{service.title}</h3>
                  <p className="font-normal text-zinc-400 text-base leading-relaxed">{service.description}</p>
                </div>
                <div className="flex items-center gap-1.5 text-zinc-400 group-hover:text-white transition-colors">
                  <span className="font-medium text-sm">Learn More</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
};
