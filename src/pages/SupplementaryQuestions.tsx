// src/pages/SupplementaryQuestions.tsx

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { assessmentService } from '@/services/apiService'; // ✅ CORRECTED: Named import
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { LoaderCircle, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

export default function SupplementaryQuestions() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const assessmentId = parseInt(id || '0');

  const [answer1, setAnswer1] = useState('');
  const [answer2, setAnswer2] = useState('');

  const { data: questionsData, isLoading, error, isError } = useQuery({
    queryKey: ['supplementaryQuestions', assessmentId],
    queryFn: () => {
        if (!assessmentId) return Promise.reject(new Error("Invalid Assessment ID"));
        // ✅ CORRECTED: Using the new service structure
        return assessmentService.getSupplementaryQuestions(assessmentId);
    },
    enabled: !!assessmentId,
  });

  const finishMutation = useMutation({
    mutationFn: (answers: { q1: string, q2: string }) => {
        if (!assessmentId) return Promise.reject(new Error("Invalid Assessment ID"));
        // ✅ CORRECTED: Using the new service structure
        return assessmentService.finish(assessmentId, answers);
    },
    onSuccess: (data) => {
      if (data.success) {
        toast.success("ارزیابی شما با موفقیت ثبت شد!");
        navigate(`/results/${assessmentId}`);
      } else {
        throw new Error(data.message || "خطا در ثبت نهایی ارزیابی");
      }
    },
    onError: (err) => {
      toast.error((err as Error).message);
    }
  });

  const handleSubmit = () => {
    finishMutation.mutate({ q1: answer1, q2: answer2 });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <LoaderCircle className="w-12 h-12 animate-spin text-primary" />
        <p className="mt-4 text-lg">در حال آماده‌سازی سوالات تکمیلی...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-center">
        <AlertTriangle className="w-12 h-12 text-destructive" />
        <h2 className="mt-4 text-2xl font-bold">خطا در دریافت سوالات</h2>
        <p className="mt-2 text-muted-foreground">{error?.message || "مشکلی پیش آمده است."}</p>
        <Button onClick={() => navigate('/dashboard')} className="mt-6">بازگشت</Button>
      </div>
    );
  }

  const questions = questionsData?.data;

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-2xl">سوالات تکمیلی</CardTitle>
          <CardDescription>
            برای درک عمیق‌تر، لطفاً به دو سوال زیر پاسخ دهید.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="q1" className="font-semibold">{questions?.supplementary_question_1}</label>
            <Textarea
              id="q1"
              value={answer1}
              onChange={(e) => setAnswer1(e.target.value)}
              placeholder="پاسخ خود را اینجا بنویسید..."
              className="min-h-[100px]"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="q2" className="font-semibold">{questions?.supplementary_question_2}</label>
            <Textarea
              id="q2"
              value={answer2}
              onChange={(e) => setAnswer2(e.target.value)}
              placeholder="پاسخ خود را اینجا بنویسید..."
              className="min-h-[100px]"
            />
          </div>
          <Button onClick={handleSubmit} className="w-full" disabled={finishMutation.isPending}>
            {finishMutation.isPending ? (
              <LoaderCircle className="w-5 h-5 animate-spin" />
            ) : (
              "پایان و مشاهده نتایج"
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
