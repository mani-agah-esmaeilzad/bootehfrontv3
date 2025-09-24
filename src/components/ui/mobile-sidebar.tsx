// src/components/ui/mobile-sidebar.tsx

import { Link, useLocation } from "react-router-dom";
import { Home, Users, FileText, BarChart3, Building } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

// Define navigation items for easier management
const navItems = [
  { to: "/admin/dashboard", icon: Home, label: "داشبورد" },
  { to: "/admin/users", icon: Users, label: "کاربران" },
  { to: "/admin/questionnaires", icon: FileText, label: "پرسشنامه‌ها" },
  { to: "/admin/reports", icon: BarChart3, label: "گزارش‌ها" },
  { to: "/admin/organizations", icon: Building, label: "سازمان‌ها" },
];

export default function MobileSidebar() {
  const location = useLocation();

  return (
    <nav className="grid gap-6 text-lg font-medium">
      <Link
        to="/admin/dashboard"
        className="group flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:text-base"
      >
        <Logo className="h-5 w-5 transition-all group-hover:scale-110" />
        <span className="sr-only">HR Booteh</span>
      </Link>
      {navItems.map((item) => {
        const isActive = location.pathname.startsWith(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            className={cn(
              "flex items-center gap-4 px-2.5",
              isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
