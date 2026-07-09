import {
  LayoutDashboard,
  CheckSquare,
  BarChart3,
  Plug,
  Settings,
  Brain,
  Calendar,
  Network,
  Compass,
  FileText,
  Bell,
  Activity,
  ShieldCheck,
  ClipboardCopy,
  Users,
  Video,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const navigation: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { title: "Today's Focus", href: "/todays-focus", icon: Compass },
      { title: "Tasks Queue", href: "/tasks", icon: CheckSquare },
      { title: "Calendar", href: "/calendar", icon: Calendar },
      { title: "Meetings", href: "/meetings", icon: Video },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { title: "AI Daily Brief", href: "/brief", icon: Sparkles },
      { title: "AI Insights", href: "/insights", icon: Brain },
      { title: "Analytics", href: "/analytics", icon: BarChart3 },
      { title: "Dependencies", href: "/dependencies", icon: Network },
    ],
  },
  {
    label: "Resources",
    items: [
      { title: "Notifications", href: "/notifications", icon: Bell, badge: "New" },
      { title: "Activity Feed", href: "/activity", icon: Activity },
      { title: "Documents", href: "/documents", icon: FileText },
    ],
  },
  {
    label: "System & Admin",
    items: [
      { title: "Admin Portal", href: "/admin", icon: Users },
      { title: "System Reports", href: "/reports", icon: ClipboardCopy },
      { title: "Security Audit", href: "/audit", icon: ShieldCheck },
      { title: "Integrations", href: "/integrations", icon: Plug },
      { title: "Settings", href: "/settings", icon: Settings },
    ],
  },
];
