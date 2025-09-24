// src/pages/admin/AdminReportDetail.tsx

import React from 'react'; // ✅ خط جدید برای رفع خطا اضافه شد
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import apiService from '@/services/apiService';
import { ArrowRight, FileText, User, Activity, LoaderCircle, AlertTriangle } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { SpiderChart } from '@/components/ui/SpiderChart';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

// کامپوننت برای نمایش گیج امتیاز
const ScoreGauge = ({ score, maxScore }: { score: number; maxScore: number }) => {
  const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;
  const colorClass =
    percentage >= 80
      ? 'text-green-500'
      : percentage >= 50
      ? 'text-yellow-500'
      : 'text-red-500';

  return (
    <div className="flex flex-col items-center justify-center gap-2">
      <div className={`text-5xl font-bold ${colorClass}`}>
        {score}
        <span className="text-2xl text-muted-foreground">/ {maxScore}</span>
      </div>
      <p className="text-sm font-medium text-muted-foreground">امتیاز کل</p>
    </div>
  );
};

export default function AdminReportDetail() {
  const { id } = useParams<{ id: string }>();
  const assessmentId = Number(id);

  const { data: report, isLoading, isError, error } = useQuery({
    queryKey: ['adminReportDetail', assessmentId],
    queryFn: () => apiService.getAdminReportDetail(assessmentId),
    enabled: !!assessmentId,
  });
  
  const chartData = React.useMemo(() => {
    return report?.data?.factor_scores?.map((item: any) => ({
      factor: item.factor,
      score: item.score,
    })) || [];
  }, [report]);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
            <Skeleton className="h-10 w-1/4" />
            <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-40 rounded-lg" />
          <Skeleton className="h-40 rounded-lg" />
          <Skeleton className="h-40 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Skeleton className="h-96 rounded-lg" />
            <Skeleton className="h-96 rounded-lg" />
        </div>
        <Skeleton className="h-64 rounded-lg" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-full p-6">
        <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>خطا در بارگذاری گزارش</AlertTitle>
            <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!report?.data) {
    return <div className="text-center p-8">گزارشی یافت نشد.</div>;
  }
  
  const { data } = report;

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 font-vazir">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">جزئیات گزارش ارزیابی</h1>
        <Button asChild variant="outline">
          <Link to="/admin/reports">
            <ArrowRight className="mr-2 h-4 w-4" />
            بازگشت به لیست
          </Link>
        </Button>
      </div>

      {/* بخش اطلاعات کلی */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">کاربر</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.username}</div>
            <p className="text-xs text-muted-foreground">{data.email}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">نام پرسشنامه</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.questionnaire_title}</div>
            <p className="text-xs text-muted-foreground">
              تکمیل شده در: {new Date(data.completed_at).toLocaleDateString('fa-IR')}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">امتیاز نهایی</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <ScoreGauge score={data.score} maxScore={data.max_score} />
          </CardContent>
        </Card>
      </div>

      {/* بخش نمودارها */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>نمودار شایستگی‌ها</CardTitle>
            <CardDescription>نمایش کلی نقاط قوت و ضعف کاربر.</CardDescription>
          </CardHeader>
          <CardContent>
            <SpiderChart 
              data={chartData} 
              domain={[0, Math.max(...chartData.map(d => d.score), 4)]}
              chartColor="hsl(var(--primary))"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>جزئیات امتیازات</CardTitle>
            <CardDescription>مقایسه امتیازات کسب شده در هر شایستگی.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-[400px] w-full">
              <ResponsiveContainer>
                <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                  <XAxis type="number" hide />
                  <YAxis
                    dataKey="factor"
                    type="category"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: 'hsl(var(--foreground))', fontSize: 14 }}
                    width={120}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent
                        labelFormatter={(value) => <div className="font-bold">{value}</div>}
                    />}
                  />
                  <Bar dataKey="score" fill="hsl(var(--primary))" radius={5} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* بخش تحلیل متنی و توجیهات */}
      <Card>
        <CardHeader>
          <CardTitle>تحلیل و توجیهات هوش مصنوعی</CardTitle>
          <CardDescription>
            در این بخش می‌توانید دلیل تخصیص هر امتیاز را بر اساس تحلیل هوش مصنوعی از پاسخ‌های کاربر مشاهده کنید.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm max-w-none dark:prose-invert mb-6 p-4 bg-muted/50 rounded-lg">
             <h3 className="font-semibold">خلاصه تحلیل کلی:</h3>
             <p>{data.description}</p>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px]">شایستگی (Factor)</TableHead>
                <TableHead className="text-center w-[100px]">امتیاز</TableHead>
                <TableHead>توجیه تحلیل (Justification)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.factor_scores?.map((item: any, index: number) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{item.factor}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant="secondary">{item.score}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {item.justification}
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
