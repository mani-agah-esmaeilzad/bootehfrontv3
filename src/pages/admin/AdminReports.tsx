// src/pages/admin/AdminReports.tsx

import { useQuery } from '@tanstack/react-query';
import { adminService } from '@/services/apiService'; // ✅ اصلاح شد
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { LoaderCircle, AlertTriangle, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';

export default function AdminReports() {
  const navigate = useNavigate();
  const { data: reports, isLoading, error } = useQuery({
    queryKey: ['adminReports'],
    queryFn: adminService.getReports, // ✅ اصلاح شد
  });

  if (isLoading) return <div className="flex justify-center items-center h-64"><LoaderCircle className="w-8 h-8 animate-spin" /></div>;
  if (error) return <div className="text-red-500 p-4 bg-red-100 rounded-md flex items-center gap-2"><AlertTriangle /> {error.message}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">گزارش ارزیابی‌ها</h1>
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>کاربر</TableHead>
                <TableHead>پرسشنامه</TableHead>
                <TableHead>تاریخ تکمیل</TableHead>
                <TableHead>عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports?.data?.map((report: any) => (
                <TableRow key={report.assessment_id}>
                  <TableCell>{report.first_name} {report.last_name} ({report.username})</TableCell>
                  <TableCell>{report.questionnaire_title}</TableCell>
                  <TableCell>{new Date(report.completed_at).toLocaleDateString('fa-IR')}</TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm" onClick={() => navigate(`/admin/reports/${report.assessment_id}`)}>
                      <Eye className="w-4 h-4" />
                      <span className="mr-2">مشاهده جزئیات</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
