// src/pages/Results.tsx

import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import apiService from '@/services/apiService';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowRight, LoaderCircle, AlertTriangle } from 'lucide-react';
import { SpiderChart } from '@/components/ui/SpiderChart';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

const Results = () => {
    const { id } = useParams<{ id: string }>();
    const assessmentId = Number(id);
    const navigate = useNavigate();

    const { data: report, isLoading, isError, error } = useQuery({
        queryKey: ['assessmentResults', assessmentId],
        queryFn: () => apiService.getAssessmentResults(assessmentId),
        enabled: !!assessmentId,
    });

    const renderContent = () => {
        // ✅ تغییر اصلی: ابتدا بررسی می‌کنیم که داده‌ها و factor_scores وجود دارند
        if (!report?.data?.assessment || !Array.isArray(report.data.assessment.factor_scores)) {
            return (
                <div className="text-center p-8 text-muted-foreground">
                    داده‌های گزارش برای نمایش آماده نیست.
                </div>
            );
        }

        const { assessment } = report.data;
        const chartData = assessment.factor_scores.map((item: any) => ({
            factor: item.factor,
            score: item.score,
        }));

        return (
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>خلاصه تحلیل هوش مصنوعی</CardTitle>
                    </CardHeader>
                    <CardContent className="prose prose-sm max-w-none dark:prose-invert">
                        <p>{assessment.description}</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>نمودار شایستگی‌ها</CardTitle>
                        <CardDescription>
                            این نمودار نقاط قوت و ضعف شما را بر اساس پاسخ‌هایتان نمایش می‌دهد.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <SpiderChart 
                            data={chartData} 
                            domain={[0, Math.max(...chartData.map(d => d.score), 4)]}
                            chartColor="hsl(var(--primary))"
                        />
                    </CardContent>
                </Card>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gray-50/50 dark:bg-muted/40 p-4 md:p-8 flex items-center justify-center font-vazir">
            <div className="w-full max-w-4xl">
                <Card className="animate-scale-in">
                    <CardHeader className="text-center">
                        <CardTitle className="text-3xl font-bold">نتایج ارزیابی شما</CardTitle>
                        <CardDescription>
                            تحلیل نهایی بر اساس گفتگوی شما با مشاور هوشمند آماده شده است.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {(() => {
                            if (isLoading) {
                                return (
                                    <div className="space-y-4 p-6">
                                        <Skeleton className="h-24 w-full" />
                                        <Skeleton className="h-96 w-full" />
                                    </div>
                                );
                            }

                            if (isError) {
                                return (
                                    <Alert variant="destructive" className="m-4">
                                        <AlertTriangle className="h-4 w-4" />
                                        <AlertTitle>خطا در دریافت گزارش</AlertTitle>
                                        <AlertDescription>{error.message}</AlertDescription>
                                    </Alert>
                                );
                            }
                            
                            return renderContent();
                        })()}
                    </CardContent>
                    <div className="p-6 border-t flex justify-center">
                        <Button onClick={() => navigate('/dashboard')}>
                            <ArrowRight className="ml-2 h-4 w-4" />
                            بازگشت به داشبورد
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default Results;
