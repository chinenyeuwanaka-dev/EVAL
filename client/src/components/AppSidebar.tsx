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
import { LayoutDashboard, MessageSquare, Lightbulb, Radio, Settings, HelpCircle, Vote, BarChart3, Info, FileText, Kanban, BarChart2, PieChart, TrendingUp, Users } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useRole, type UserRole } from "@/lib/roleContext";

export default function AppSidebar() {
  const [location] = useLocation();
  const { role, setRole } = useRole();

  // Citizen: Submit feedback, view proposals, participate
  const citizenNav = [
    { title: "Submit Feedback", url: "/feedback-form", icon: MessageSquare },
    { title: "View Proposals", url: "/proposals", icon: Vote },
    { title: "My Community", url: "/feedback", icon: Users },
  ];

  // Senator: Trends, insights, policy guidance
  const senatorNav = [
    { title: "Senator Dashboard", url: "/senator-dashboard", icon: TrendingUp },
    { title: "Insights", url: "/insights", icon: Lightbulb },
    { title: "M&E Metrics", url: "/me-metrics", icon: BarChart3 },
    { title: "Proposals", url: "/proposals", icon: Vote },
  ];

  // Councillor: Manage issues, track resolutions
  const councillorNav = [
    { title: "Issue Board", url: "/councillor-dashboard", icon: Kanban },
    { title: "Community Issues", url: "/feedback", icon: MessageSquare },
    { title: "Insights", url: "/insights", icon: Lightbulb },
  ];

  // Donor: Program outcomes, impact metrics
  const donorNav = [
    { title: "Donor Dashboard", url: "/donor-dashboard", icon: PieChart },
    { title: "M&E Metrics", url: "/me-metrics", icon: BarChart3 },
    { title: "Program Insights", url: "/insights", icon: Lightbulb },
  ];

  // Partner: Collaboration tools, shared insights
  const partnerNav = [
    { title: "Partner Hub", url: "/dashboard", icon: LayoutDashboard },
    { title: "Proposals", url: "/proposals", icon: Vote },
    { title: "Shared Insights", url: "/insights", icon: Lightbulb },
    { title: "M&E Metrics", url: "/me-metrics", icon: BarChart3 },
  ];

  // Admin: Full access
  const adminNav = [
    { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
    { title: "Community Feedback", url: "/feedback", icon: MessageSquare },
    { title: "M&E Survey", url: "/feedback-form", icon: FileText },
    { title: "Proposals", url: "/proposals", icon: Vote },
    { title: "Councillor Board", url: "/councillor-dashboard", icon: Kanban },
    { title: "Senator Dashboard", url: "/senator-dashboard", icon: BarChart2 },
    { title: "Donor Dashboard", url: "/donor-dashboard", icon: PieChart },
    { title: "Insights", url: "/insights", icon: Lightbulb },
    { title: "M&E Metrics", url: "/me-metrics", icon: BarChart3 },
    { title: "Feedback Sources", url: "/sources", icon: Radio },
  ];

  const getRoleNav = () => {
    switch (role) {
      case "citizen":
        return citizenNav;
      case "senator":
        return senatorNav;
      case "councillor":
        return councillorNav;
      case "donor":
        return donorNav;
      case "partner":
        return partnerNav;
      default:
        return adminNav;
    }
  };

  const secondaryItems = [
    { title: "About", url: "/about", icon: Info },
    { title: "Settings", url: "/settings", icon: Settings },
    { title: "Help", url: "/help", icon: HelpCircle },
  ];

  const navItems = getRoleNav();

  return (
    <Sidebar data-testid="sidebar-main">
      <SidebarHeader className="p-6 space-y-3">
        <h2 className="text-xl font-bold" data-testid="text-app-title">
          EVAL
        </h2>
        
        <div className="space-y-2">
          <label className="text-xs font-semibold text-muted-foreground">Role</label>
          <select 
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            data-testid="select-role-sidebar"
            className="w-full px-3 py-2 text-sm rounded-md border border-input bg-background hover-elevate active-elevate-2"
          >
            <option value="citizen">Citizen</option>
            <option value="senator">Senator</option>
            <option value="councillor">Councillor</option>
            <option value="donor">Donor</option>
            <option value="partner">Partner</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="capitalize">{role === "admin" ? "All Features" : `${role} Dashboard`}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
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
          © 2024 EVAL Platform · {role.charAt(0).toUpperCase() + role.slice(1)}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
