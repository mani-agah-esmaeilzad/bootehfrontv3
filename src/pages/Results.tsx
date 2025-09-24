// src/pages/Results.tsx

import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { assessmentService } from '@/services/apiService'; // Keep the corrected service import
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { LoaderCircle, AlertTriangle } from 'lucide-react';
import SpiderChart from '@/components/ui/SpiderChart'; // ✅ This default import now works correctly
import { Competency } from '@/contexts/assessment-context';

export default function Results() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const assessmentId = parseInt(id || "0");

  const { data, isLoading, error, isError } = useQuery({
    queryKey: ['assessmentResult', assessmentId],
    queryFn: () => {
      if (!assessmentId) return Promise.reject(new Error("Invalid Assessment ID"));
      return assessmentService.getResults(assessmentId);
    },
    enabled: !!assessmentId,
  });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
        <LoaderCircle className="w-12 h-12 animate-spin text-primary" />
        <p className="mt-4 text-lg">در حال بارگذاری نتایج...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 text-center">
        <AlertTriangle className="w-12 h-12 text-destructive" />
        <h2 className="mt-4 text-2xl font-bold">خطا در دریافت نتایج</h2>
        <p className="mt-2 text-muted-foreground">{error?.message || "مشکلی پیش آمده است."}</p>
        <Button onClick={() => navigate('/dashboard')} className="mt-6">بازگشت به داشبورد</Button>
      </div>
    );
  }

  const result = data?.data?.assessment;
  const competencies = result?.factor_scores || [];

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-4 sm:p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Card className="w-full shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold">نتایج ارزیابی شما</CardTitle>
            <CardDescription className="text-lg">
              تحلیل جامع عملکرد شما در این سناریو
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="w-full h-80">
                <SpiderChart data={competencies} />
              </div>
              
              <div className="space-y-4">
                <Card>
                    <CardHeader>
                        <CardTitle>امتیاز نهایی</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-5xl font-bold text-center">
                            {result?.score}
                            <span className="text-2xl text-muted-foreground"> / {result?.max_score || 100}</span>
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>تفسیر کلی</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm leading-relaxed text-justify">
                            {result?.description || "تحلیلی برای این ارزیابی یافت نشد."}
                        </p>
                    </CardContent>
                </Card>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-bold mb-4 text-center md:text-right">جزئیات شایستگی‌ها</h3>
              <div className="space-y-4">
                {competencies.map((comp: Competency, index: number) => (
                  <Card key={index} className="bg-background/50">
                    <CardHeader>
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-md">{comp.factor}</CardTitle>
                        <span className="font-bold text-lg">{comp.score} / 4</span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{comp.justification}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <div className="text-center pt-6">
                <Button onClick={() => navigate('/dashboard')} size="lg">
                    بازگشت به داشبورد
                </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
