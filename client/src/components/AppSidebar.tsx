import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { LayoutDashboard, MessageSquare, Lightbulb, Radio, Settings, HelpCircle, Vote, BarChart3, Info, FileText, Kanban, BarChart2, PieChart } from "lucide-react";
import { Link, useLocation } from "wouter";

const mainFunctions = [
  {
    title: "Community Feedback",
    url: "/feedback",
    icon: MessageSquare,
  },
  {
    title: "M&E Survey Form",
    url: "/feedback-form",
    icon: FileText,
  },
  {
    title: "Community Proposals",
    url: "/proposals",
    icon: Vote,
  },
];

const analyticsItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Councillor Board",
    url: "/councillor-dashboard",
    icon: Kanban,
  },
  {
    title: "Senator Dashboard",
    url: "/senator-dashboard",
    icon: BarChart2,
  },
  {
    title: "Donor Dashboard",
    url: "/donor-dashboard",
    icon: PieChart,
  },
  {
    title: "Insights",
    url: "/insights",
    icon: Lightbulb,
  },
  {
    title: "M&E Metrics",
    url: "/me-metrics",
    icon: BarChart3,
  },
  {
    title: "Feedback Sources",
    url: "/sources",
    icon: Radio,
  },
];

const secondaryItems = [
  {
    title: "About",
    url: "/about",
    icon: Info,
  },
  {
    title: "Settings",
    url: "/settings",
    icon: Settings,
  },
  {
    title: "Help",
    url: "/help",
    icon: HelpCircle,
  },
];

export default function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar data-testid="sidebar-main">
      <SidebarHeader className="p-6">
        <h2 className="text-xl font-bold" data-testid="text-app-title">
          EVAL
        </h2>
        <p className="text-xs text-muted-foreground">Evaluation + Democracy</p>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main Functions</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainFunctions.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url || location.startsWith(item.url)}>
                    <Link href={item.url} data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Analytics & Administration</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {analyticsItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url || location.startsWith(item.url)}>
                    <Link href={item.url} data-testid={`link-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Support</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {secondaryItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={`link-${item.title.toLowerCase()}`}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 border-t">
        <div className="text-xs text-muted-foreground">
          © 2024 EVAL Platform
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
