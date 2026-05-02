import React from "react";
import { Button } from "@/components/ui/button";

export const JoinWebSummitButton = (): React.ReactElement => {
  return (
    <Button
      variant="outline"
      data-testid="button-join-web-summit"
      className="h-auto w-[232.64px] min-h-[52px] rounded-xl border border-solid border-white bg-transparent text-white font-medium text-base text-center tracking-[0] leading-normal whitespace-nowrap hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-transparent outline-none px-6 py-[17px]"
    >
      JOIN WEB SUMMIT 2025
    </Button>
  );
};
