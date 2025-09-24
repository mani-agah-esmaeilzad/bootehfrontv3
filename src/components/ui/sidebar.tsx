// src/components/ui/sidebar.tsx

import { Link, useLocation } from 'react-router-dom';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Home, Users, FileText, BarChart3, Settings, Building } from "lucide-react";
import { cn } from '@/lib/utils';
import { Logo } from './logo';

const navItems = [
  { to: "/admin/dashboard", icon: Home, label: "داشبورد" },
  { to: "/admin/users", icon: Users, label: "کاربران" },
  { to: "/admin/questionnaires", icon: FileText, label: "پرسشنامه‌ها" },
  { to: "/admin/reports", icon: BarChart3, label: "گزارش‌ها" },
  { to: "/admin/organizations", icon: Building, label: "سازمان‌ها" },
];

const NavLink = ({ to, icon: Icon, label }: { to: string, icon: React.ElementType, label: string }) => {
  const location = useLocation();
  const isActive = location.pathname.startsWith(to);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          to={to}
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-lg transition-colors md:h-8 md:w-8",
            isActive ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <>
            <Icon className="h-5 w-5" />
            <span className="sr-only">{label}</span>
          </>
        </Link>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
};

export default function Sidebar() {
  return (
    <TooltipProvider>
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-14 flex-col border-r bg-background sm:flex">
        <nav className="flex flex-col items-center gap-4 px-2 sm:py-5">
          <Link
            to="/admin/dashboard"
            className="group flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:h-8 md:w-8 md:text-base"
          >
            <Logo className="h-4 w-4 transition-all group-hover:scale-110" />
            <span className="sr-only">HR Booteh</span>
          </Link>
          {navItems.map(item => (
            <NavLink key={item.to} {...item} />
          ))}
        </nav>
        <nav className="mt-auto flex flex-col items-center gap-4 px-2 sm:py-5">
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                to="#"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8"
              >
                <>
                  <Settings className="h-5 w-5" />
                  <span className="sr-only">تنظیمات</span>
                </>
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right">تنظیمات</TooltipContent>
          </Tooltip>
        </nav>
      </aside>
    </TooltipProvider>
  );
}
