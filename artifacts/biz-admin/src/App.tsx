import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";
import { DashboardPage } from "@/pages/DashboardPage";
import { GalleryManagerPage } from "@/pages/GalleryManagerPage";
import { FaceTaggingPage } from "@/pages/FaceTaggingPage";
import { ContentManagerPage } from "@/pages/ContentManagerPage";
import SubscribersPage from "@/pages/subscribers";
import { AdminWebEditor } from "@/pages/admin/AdminWebEditor";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={DashboardPage} />
        <Route path="/gallery" component={GalleryManagerPage} />
        <Route path="/faces" component={FaceTaggingPage} />
        <Route path="/content" component={ContentManagerPage} />
        <Route path="/subscribers" component={SubscribersPage} />
        <Route path="/web-editor" component={AdminWebEditor} />
        <Route>
          <div className="flex items-center justify-center h-full text-zinc-500">Page not found</div>
        </Route>
      </Switch>
    </Layout>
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
