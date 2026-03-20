import { Card, CardContent } from "@/components/ui/card";

const services = [
  {
    title: "Networking & Meetups",
    description:
      "Connect with industry leaders, investors, and fellow entrepreneurs at major conferences.",
  },
  {
    title: "Showcasing Innovation",
    description: "A platform to display groundbreaking ideas and businesses.",
  },
  {
    title: "Business & Tech Growt",
    description:
      "Access resources, mentorship, and funding opportunities tailored for Black entrepreneurs.",
  },
];

export const ServicesOverviewSection = (): JSX.Element => {
  return (
    <section className="flex flex-col items-start gap-12 p-24 self-stretch w-full bg-black">
      {/* Section heading */}
      <h2 className="self-stretch [font-family:'Poppins',Helvetica] font-semibold text-white text-[40px] text-center tracking-[0] leading-[normal]">
        What we do?
      </h2>

      {/* Service cards row */}
      <div className="flex items-start gap-8 self-stretch w-full">
        {services.map((service, index) => (
          <Card
            key={index}
            className="flex flex-col min-w-[200px] h-[291px] items-start justify-between p-8 flex-1 grow bg-[#0d0d0d] rounded-[18px] border-0"
          >
            <CardContent className="flex flex-col h-full items-start justify-between p-0 w-full">
              {/* Card title */}
              <h3 className="self-stretch [font-family:'Poppins',Helvetica] font-semibold text-gray-200 text-xl tracking-[0] leading-[normal]">
                {service.title}
              </h3>

              {/* Card description */}
              <p className="self-stretch [font-family:'Poppins',Helvetica] font-normal text-[#ffffff80] text-lg tracking-[0] leading-[normal]">
                {service.description}
              </p>

              {/* Learn More link */}
              <div className="flex items-center gap-2 self-stretch w-full">
                <span className="[font-family:'Poppins',Helvetica] font-medium text-gray-200 text-lg tracking-[0] leading-[normal]">
                  Learn More
                </span>
                <img
                  className="w-6 h-6"
                  alt="Phosphor icons"
                  src="/figmaAssets/phosphor-icons---arrowright.svg"
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};
