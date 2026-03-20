import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const WebSummitEventSection = (): JSX.Element => {
  const [email, setEmail] = useState("");

  return (
    <section className="flex flex-col items-center w-full px-[50px] py-[60px]">
      <div
        className="flex flex-col w-full items-center justify-center gap-2.5 px-8 py-16 rounded-[18px] border-2 border-solid border-gray-700 min-h-[486px]"
        style={{
          background:
            "linear-gradient(0deg, rgba(0,0,0,0.64) 0%, rgba(0,0,0,0.64) 100%), url(../figmaAssets/section-1.png) 50% 50% / cover",
        }}
      >
        <div className="flex flex-col w-full max-w-[672px] items-center justify-center gap-7">
          {/* Heading */}
          <h2 className="self-stretch [font-family:'Inter',Helvetica] font-bold text-white text-4xl text-center tracking-[-1.40px] leading-9 whitespace-nowrap">
            Stay in The Zone
          </h2>

          {/* Subtitle */}
          <p className="self-stretch [font-family:'Inter',Helvetica] font-normal text-gray-300 text-lg text-center tracking-[0] leading-[1.5]">
            Get exclusive updates, success stories, and early access to our
            events right in your inbox.
          </p>

          {/* Email input + button row */}
          <div className="flex items-center justify-center gap-4 w-full">
            {/* Email input */}
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-[254px] h-[54px] bg-white rounded-lg border border-solid border-gray-200 [font-family:'Inter',Helvetica] font-normal text-[#adaebc] text-lg tracking-[0] leading-7 placeholder:text-[#adaebc] placeholder:text-lg"
            />

            {/* Join Now button */}
            <Button
              className="w-32 h-[54px] rounded-lg bg-gray-800 hover:bg-gray-700 border border-gray-600 [font-family:'Inter',Helvetica] font-medium text-white text-base text-center tracking-[0] leading-normal whitespace-nowrap h-auto"
              onClick={() => {}}
            >
              JOIN NOW
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
