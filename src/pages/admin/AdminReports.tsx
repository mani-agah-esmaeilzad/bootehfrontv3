// src/pages/admin/AdminReports.tsx

import { useQuery, useMutation } from '@tanstack/react-query';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, FileDown, Eye, LoaderCircle, AlertTriangle } from 'lucide-react';
import { useNavigate } from "react-router-dom";
// ✅ تغییر اصلی اینجاست: فقط یک import به صورت default
import apiService from "@/services/apiService";
import { toast } from 'sonner';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface Report {
    assessment_id: number;
    completed_at: string;
    user_id: number;
    username: string;
    first_name: string;
    last_name: string;
    questionnaire_title: string;
}

const AdminReports = () => {
    const navigate = useNavigate();

    const { data: reportsResponse, isLoading, isError, error } = useQuery({
        queryKey: ['adminReports'],
        // ✅ فراخوانی صحیح تابع از آبجکت apiService
        queryFn: apiService.getAdminReports,
    });

    const exportMutation = useMutation({
        // ✅ فراخوانی صحیح تابع از آبجکت apiService
        mutationFn: (userId: number) => apiService.exportUserResults(userId),
        onSuccess: (blob, userId) => {
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const user = reports?.find(r => r.user_id === userId);
            a.download = `results-${user?.username || userId}.xlsx`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
            toast.success("فایل اکسل با موفقیت دانلود شد.");
        },
        onError: (error) => {
            toast.error(`خطا در ایجاد خروجی: ${error.message}`);
        },
    });
    
    // مقداردهی اولیه با آرایه خالی برای جلوگیری از خطا
    const reports: Report[] = reportsResponse?.data || [];

    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="flex items-center justify-center p-10">
                    <LoaderCircle className="w-8 h-8 animate-spin text-primary" />
                    <p className="mr-2">در حال بارگذاری گزارش‌ها...</p>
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

        if (reports.length === 0) {
            return (
                <div className="text-center p-10 text-muted-foreground">
                    هیچ گزارش تکمیلی یافت نشد.
                </div>
            );
        }

        return (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>نام کاربر</TableHead>
                        <TableHead>نام پرسشنامه</TableHead>
                        <TableHead>تاریخ تکمیل</TableHead>
                        <TableHead className="text-right">عملیات</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {reports.map((report) => (
                        <TableRow key={report.assessment_id}>
                            <TableCell className="font-medium">{`${report.first_name} ${report.last_name}`}</TableCell>
                            <TableCell>{report.questionnaire_title}</TableCell>
                            <TableCell>{new Date(report.completed_at).toLocaleDateString('fa-IR')}</TableCell>
                            <TableCell className="text-right">
                                 <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem onClick={() => navigate(`/admin/reports/${report.assessment_id}`)}>
                                            <Eye className="ml-2 h-4 w-4" />
                                            مشاهده گزارش
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => exportMutation.mutate(report.user_id)}>
                                            <FileDown className="ml-2 h-4 w-4" />
                                            خروجی اکسل
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        );
    };

    return (
        <div className="p-4 md:p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-semibold">گزارش ارزیابی‌ها</h1>
                <Button variant="outline" disabled>
                    <FileDown className="mr-2 h-4 w-4" />
                    خروجی گروهی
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

export default AdminReports;
