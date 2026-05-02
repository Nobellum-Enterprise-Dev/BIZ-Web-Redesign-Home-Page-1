import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AdminApp } from "@/pages/admin/AdminApp";
import { AdminSetup } from "@/pages/admin/AdminSetup";

function Router() {
  return (
    <Switch>
      <Route path="/" component={AdminApp} />
      <Route path="/setup" component={AdminSetup} />
      <Route path="/gallery" component={AdminApp} />
      <Route path="/content" component={AdminApp} />
      <Route path="/editor" component={AdminApp} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
