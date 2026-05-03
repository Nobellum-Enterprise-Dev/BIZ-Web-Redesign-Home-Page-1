import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { useAuth } from "@workspace/replit-auth-web";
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

function LoginGate() {
  const { isLoading, isAuthenticated, login } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-400">
        Loading…
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 px-4">
        <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 text-center shadow-xl">
          <h1 className="text-2xl font-semibold text-zinc-100">BIZ Admin</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Sign in to access the admin portal.
          </p>
          <button
            type="button"
            onClick={login}
            className="mt-6 w-full rounded-md bg-amber-500 px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-amber-400 transition-colors"
            data-testid="button-login"
          >
            Log in
          </button>
        </div>
      </div>
    );
  }

  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <Router />
    </WouterRouter>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <LoginGate />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
