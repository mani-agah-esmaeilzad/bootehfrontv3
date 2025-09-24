// src/pages/admin/AdminOrganizations.tsx

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle, Users, FileText, LoaderCircle, AlertTriangle } from 'lucide-react';
// ✅ تغییر اصلی اینجاست:
import apiService from '@/services/apiService';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface Organization {
    id: number;
    name: string;
    slug: string;
    user_count: number;
    questionnaire_count: number;
    created_at: string;
}

const AdminOrganizations = () => {
    const navigate = useNavigate();

    const { data: orgsResponse, isLoading, isError, error } = useQuery({
        queryKey: ['adminOrganizations'],
        // ✅ فراخوانی صحیح تابع
        queryFn: apiService.getAdminOrganizations,
    });
    
    // مقداردهی اولیه با آرایه خالی
    const organizations: Organization[] = orgsResponse?.data || [];

    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="flex items-center justify-center p-10">
                    <LoaderCircle className="w-8 h-8 animate-spin text-primary" />
                    <p className="mr-2">در حال بارگذاری سازمان‌ها...</p>
                </div>
            );
        }

        if (isError) {
             return (
                <Alert variant="destructive" className="m-4">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>خطا</AlertTitle>
                    <AlertDescription>{error.message}</AlertDescription>
                </Alert>
            );
        }

        if (organizations.length === 0) {
            return (
                <div className="text-center p-10 text-muted-foreground">
                    هیچ سازمانی یافت نشد. برای شروع یکی جدید ایجاد کنید.
                </div>
            );
        }

        return (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>نام سازمان</TableHead>
                        <TableHead>شناسه (Slug)</TableHead>
                        <TableHead>تعداد کاربران</TableHead>
                        <TableHead>تعداد پرسشنامه‌ها</TableHead>
                        <TableHead>تاریخ ایجاد</TableHead>
                        <TableHead className="text-right">عملیات</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {organizations.map((org) => (
                        <TableRow key={org.id}>
                            <TableCell className="font-medium">{org.name}</TableCell>
                            <TableCell>{org.slug}</TableCell>
                            <TableCell className="flex items-center">
                                <Users className="h-4 w-4 ml-2 text-muted-foreground" />
                                {org.user_count}
                            </TableCell>
                            <TableCell className="flex items-center">
                                <FileText className="h-4 w-4 ml-2 text-muted-foreground" />
                                {org.questionnaire_count}
                            </TableCell>
                            <TableCell>{new Date(org.created_at).toLocaleDateString('fa-IR')}</TableCell>
                            <TableCell className="text-right">
                                 <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem>ویرایش</DropdownMenuItem>
                                        <DropdownMenuItem className="text-red-500">حذف</DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        );
    }
    
    return (
        <div className="p-4 md:p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-semibold">مدیریت سازمان‌ها</h1>
                <Button onClick={() => navigate('/admin/organizations/new')}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    ایجاد سازمان جدید
                </Button>
            </div>
            <Card>
                <CardContent className="p-0">
                   {renderContent()}
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminOrganizations;
