// src/components/ui/sidebar.tsx

import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, Users, FileText, BarChart2, Building, LogOut, Settings } from 'lucide-react';
import { useAssessment } from '@/contexts/assessment-context';
import { Button } from './button';
import { Logo } from './logo';

const navItems = [
    { to: "/admin/dashboard", icon: Home, label: "داشبورد" },
    { to: "/admin/users", icon: Users, label: "کاربران" },
    { to: "/admin/questionnaires", icon: FileText, label: "پرسشنامه‌ها" },
    { to: "/admin/reports", icon: BarChart2, label: "گزارش‌ها" },
    { to: "/admin/organizations", icon: Building, label: "سازمان‌ها" },
];

export const Sidebar = () => {
    const { logout } = useAssessment();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/admin/login');
    };

    return (
        <aside className="w-64 bg-sidebar text-sidebar-foreground flex flex-col border-l">
            <div className="p-6 border-b border-sidebar-border">
                <Logo />
            </div>
            <nav className="flex-1 px-4 py-6 space-y-2">
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                            `flex items-center px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                                isActive
                                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                                    : 'hover:bg-sidebar-accent/50'
                            }`
                        }
                    >
                        <item.icon className="w-5 h-5 ml-3" />
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>
            <div className="p-4 mt-auto border-t border-sidebar-border">
                <Button variant="ghost" className="w-full justify-start" onClick={handleLogout}>
                    <LogOut className="w-5 h-5 ml-3" />
                    <span>خروج</span>
                </Button>
            </div>
        </aside>
    );
};
