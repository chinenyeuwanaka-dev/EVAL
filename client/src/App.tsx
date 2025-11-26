import { Switch, Route, Link } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { JSONLDHead } from "@/components/JSONLDHead";
import AppSidebar from "@/components/AppSidebar";
import ThemeToggle from "@/components/ThemeToggle";
import { Home } from "lucide-react";
import { getPlatformSchemas } from "@/lib/jsonld-helpers";
import GuidedTour from "@/components/GuidedTour";
import SkipToContent from "@/components/SkipToContent";
import { RoleProvider } from "@/lib/roleContext";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import Submit from "@/pages/Submit";
import About from "@/pages/About";
import Help from "@/pages/Help";
import YourVoiceMatters from "@/pages/YourVoiceMatters";
import Feedback from "@/pages/Feedback";
import Insights from "@/pages/Insights";
import Sources from "@/pages/Sources";
import Settings from "@/pages/Settings";
import Proposals from "@/pages/Proposals";
import ProposalDetail from "@/pages/ProposalDetail";
import MEMetrics from "@/pages/MEMetrics";
import MetricDetail from "@/pages/MetricDetail";
import FeedbackForm from "@/pages/FeedbackForm";
import CouncillorDashboard from "@/pages/CouncillorDashboard";
import SenatorDashboard from "@/pages/SenatorDashboard";
import DonorDashboard from "@/pages/DonorDashboard";
import NotFound from "@/pages/not-found";

function DashboardLayout({ children }: { children: React.ReactNode }) {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-mobile": "18rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <SkipToContent />
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center justify-between p-2 sm:p-3 lg:p-4 border-b" role="banner">
            <div className="flex items-center gap-2">
              <SidebarTrigger data-testid="button-sidebar-toggle" aria-label="Toggle sidebar navigation" className="min-h-11 min-w-11" />
              <Link href="/">
                <Button variant="ghost" size="icon" data-testid="button-back-to-landing" aria-label="Back to landing page" className="min-h-11 min-w-11">
                  <Home className="w-5 h-5" />
                </Button>
              </Link>
            </div>
            <ThemeToggle />
          </header>
          <main id="main-content" className="flex-1 overflow-auto" tabIndex={-1}>
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/your-voice-matters" component={YourVoiceMatters} />
      <Route path="/submit" component={Submit} />
      <Route path="/feedback-form">
        <DashboardLayout>
          <FeedbackForm />
        </DashboardLayout>
      </Route>
      <Route path="/about" component={About} />
      <Route path="/help">
        <DashboardLayout>
          <Help />
        </DashboardLayout>
      </Route>
      <Route path="/dashboard">
        <DashboardLayout>
          <Dashboard />
        </DashboardLayout>
      </Route>
      <Route path="/feedback">
        <DashboardLayout>
          <Feedback />
        </DashboardLayout>
      </Route>
      <Route path="/insights">
        <DashboardLayout>
          <Insights />
        </DashboardLayout>
      </Route>
      <Route path="/sources">
        <DashboardLayout>
          <Sources />
        </DashboardLayout>
      </Route>
      <Route path="/settings">
        <DashboardLayout>
          <Settings />
        </DashboardLayout>
      </Route>
      <Route path="/proposals">
        <DashboardLayout>
          <Proposals />
        </DashboardLayout>
      </Route>
      <Route path="/proposals/:id">
        <DashboardLayout>
          <ProposalDetail />
        </DashboardLayout>
      </Route>
      <Route path="/me-metrics">
        <DashboardLayout>
          <MEMetrics />
        </DashboardLayout>
      </Route>
      <Route path="/metrics/:code">
        <DashboardLayout>
          <MetricDetail />
        </DashboardLayout>
      </Route>
      <Route path="/councillor-dashboard">
        <DashboardLayout>
          <CouncillorDashboard />
        </DashboardLayout>
      </Route>
      <Route path="/senator-dashboard">
        <DashboardLayout>
          <SenatorDashboard />
        </DashboardLayout>
      </Route>
      <Route path="/donor-dashboard">
        <DashboardLayout>
          <DonorDashboard />
        </DashboardLayout>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <RoleProvider>
          <JSONLDHead schemas={getPlatformSchemas()} />
          <Router />
          <GuidedTour />
          <Toaster />
        </RoleProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
