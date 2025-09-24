// src/pages/admin/AdminQuestionnaires.tsx

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import apiService from '@/services/apiService';

import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlusCircle, LoaderCircle, AlertTriangle, Edit } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface Questionnaire {
    id: number;
    name: string;
}

const AdminQuestionnaires = () => {
    const navigate = useNavigate();
    
    const { data: questionnairesResponse, isLoading, isError, error } = useQuery({
        queryKey: ['adminQuestionnaires'],
        queryFn: apiService.getAdminQuestionnaires,
    });

    const questionnaires: Questionnaire[] = questionnairesResponse?.data || [];

    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="flex items-center justify-center p-10">
                    <LoaderCircle className="w-8 h-8 animate-spin text-primary" />
                    <p className="mr-2">در حال بارگذاری...</p>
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

        if (questionnaires.length === 0) {
            return (
                <div className="text-center p-10 text-muted-foreground">
                    هیچ پرسشنامه‌ای یافت نشد. برای شروع یکی جدید ایجاد کنید.
                </div>
            );
        }

        return (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>نام پرسشنامه</TableHead>
                        <TableHead className="text-right w-[120px]">عملیات</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {questionnaires.map((q) => (
                        <TableRow key={q.id}>
                            <TableCell className="font-semibold">{q.name}</TableCell>
                            <TableCell className="text-right">
                                <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => navigate(`/admin/questionnaires/${q.id}/edit`)}
                                >
                                    <Edit className="ml-2 h-4 w-4" />
                                    ویرایش
                                </Button>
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
                <h1 className="text-2xl font-semibold">مدیریت پرسشنامه‌ها</h1>
                <Button onClick={() => navigate('/admin/questionnaires/new')}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    ایجاد پرسشنامه جدید
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>لیست پرسشنامه‌ها</CardTitle>
                    <CardDescription>
                        در اینجا می‌توانید پرسشنامه‌های موجود را مشاهده و ویرایش کنید.
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    {renderContent()}
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminQuestionnaires;
