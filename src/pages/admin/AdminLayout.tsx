// src/pages/admin/AdminLayout.tsx

import React from 'react';
import { Sidebar } from '@/components/ui/sidebar';
import { Outlet } from 'react-router-dom';

const AdminLayout: React.FC = () => {
    return (
        <div className="flex min-h-screen font-vazir bg-background">
            <Sidebar />
            <main className="flex-1">
                <div className="p-4 sm:p-6 lg:p-8">
                    <Outlet /> {/* محتوای هر صفحه از پنل ادمین اینجا قرار می‌گیرد */}
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
