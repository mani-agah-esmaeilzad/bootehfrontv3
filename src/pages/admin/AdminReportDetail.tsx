// src/pages/admin/AdminReportDetail.tsx

import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { adminService } from '@/services/apiService'; // ✅ اصلاح شد
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoaderCircle, AlertTriangle, ArrowLeft } from 'lucide-react';
import SpiderChart from '@/components/ui/SpiderChart';

export default function AdminReportDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const reportId = parseInt(id || "0");

  const { data: reportResponse, isLoading, error } = useQuery({
    queryKey: ['adminReport', reportId],
    queryFn: () => adminService.getReportById(reportId), // ✅ اصلاح شد
    enabled: !!reportId,
  });

  if (isLoading) return <div className="flex justify-center items-center h-64"><LoaderCircle className="w-8 h-8 animate-spin" /></div>;
  if (error) return <div className="text-red-500 p-4 bg-red-100 rounded-md flex items-center gap-2"><AlertTriangle /> {error.message}</div>;

  const report = reportResponse?.data;

  return (
    <div>
      <Button variant="outline" onClick={() => navigate(-1)} className="mb-4">
        <ArrowLeft className="w-4 h-4 ml-2" />
        بازگشت به لیست گزارش‌ها
      </Button>
      <Card>
        <CardHeader>
          <CardTitle>جزئیات گزارش برای {report?.username}</CardTitle>
          <CardDescription>پرسشنامه: {report?.questionnaire_title}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="w-full h-80">
                <SpiderChart data={report?.factor_scores || []} />
            </div>
            <div>
                <h3 className="font-bold">امتیاز نهایی: {report?.score} / {report?.max_score || 100}</h3>
                <h3 className="font-bold mt-4">تحلیل کلی:</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{report?.description}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
