// src/pages/Transition.tsx

import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import apiService from '@/services/apiService';
import { LoaderCircle, AlertTriangle } from 'lucide-react';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const Transition = () => {
    const { id } = useParams<{ id: string }>();
    const questionnaireId = Number(id);
    const navigate = useNavigate();

    const { mutate: startAssessment, isPending, isError, error, data } = useMutation({
        mutationFn: (id: number) => apiService.startAssessment(id),
        onSuccess: (response) => {
            if (response.success && response.data) {
                // با موفقیت‌آمیز بودن، به صفحه چت هدایت می‌شویم
                navigate(`/assessment/chat/${response.data.assessmentId}`, {
                    state: {
                        sessionId: response.data.sessionId,
                        initialMessage: response.data.initialMessage,
                        settings: response.data.settings
                    }
                });
            } else {
                // اگر API پاسخ موفقیت‌آمیز ندهد، خطا را نمایش می‌دهیم
                throw new Error(response.message || "پاسخ نامعتبر از سرور");
            }
        },
    });

    useEffect(() => {
        if (questionnaireId) {
            startAssessment(questionnaireId);
        } else {
            navigate('/dashboard'); // اگر ID وجود نداشت به داشبورد برگرد
        }
    }, [questionnaireId, startAssessment, navigate]);

    // ✅ نمایش وضعیت‌های مختلف به کاربر
    return (
        <div className="flex items-center justify-center min-h-screen bg-muted/40">
            <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <CardTitle>در حال آماده‌سازی ارزیابی</CardTitle>
                </CardHeader>
                <CardContent>
                    {isPending && (
                        <div className="flex flex-col items-center gap-4 p-8">
                            <LoaderCircle className="w-12 h-12 animate-spin text-primary" />
                            <p className="text-muted-foreground">لطفاً چند لحظه صبر کنید...</p>
                        </div>
                    )}
                    {isError && (
                        <div className="flex flex-col items-center gap-4 p-4">
                            <Alert variant="destructive">
                                <AlertTriangle className="h-4 w-4" />
                                <AlertTitle>خطا در شروع ارزیابی</AlertTitle>
                                <AlertDescription>{error.message}</AlertDescription>
                            </Alert>
                            <Button variant="outline" onClick={() => navigate('/dashboard')}>
                                بازگشت به داشبورد
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default Transition;
