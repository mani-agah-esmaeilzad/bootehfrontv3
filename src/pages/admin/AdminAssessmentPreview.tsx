// src/pages/admin/AdminAssessmentPreview.tsx

import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
// ✅ تغییر اصلی اینجاست:
import apiService from '@/services/apiService';
import AssessmentChat from '@/pages/AssessmentChat'; // کامپوننت چت اصلی
import { LoaderCircle, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface PreviewData {
  sessionId: string;
  initialMessage: string;
  assessmentId: number; // گرچه در پیش‌نمایش استفاده نمی‌شود، اما برای هماهنگی با کامپوننت چت لازم است
  settings: {
    has_timer: boolean;
    timer_duration: number;
  };
}

const AdminAssessmentPreview = () => {
    const { id } = useParams<{ id: string }>();
    const questionnaireId = Number(id);

    const [previewData, setPreviewData] = useState<PreviewData | null>(null);

    const { mutate: startPreview, isLoading, isError, error } = useMutation({
        mutationFn: () => apiService.startAssessmentPreview(questionnaireId),
        onSuccess: (response) => {
            if (response.success && response.data) {
                // assessmentId را به صورت ساختگی ایجاد می‌کنیم چون در حالت پیش‌نمایش واقعی نیست
                setPreviewData({ ...response.data, assessmentId: -1 }); 
            } else {
                throw new Error(response.message || "خطا در شروع پیش‌نمایش");
            }
        },
        onError: (err: any) => {
            toast.error(err.message || "خطا در ارتباط با سرور");
        },
    });

    useEffect(() => {
        if (questionnaireId) {
            startPreview();
        }
    }, [questionnaireId, startPreview]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <LoaderCircle className="w-8 h-8 animate-spin text-primary" />
                <p className="mr-2">در حال آماده‌سازی پیش‌نمایش...</p>
            </div>
        );
    }

    if (isError) {
        return (
            <Alert variant="destructive" className="m-4">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>خطا</AlertTitle>
                <AlertDescription>{error?.message}</AlertDescription>
            </Alert>
        );
    }
    
    // کامپوننت چت اصلی را با داده‌های پیش‌نمایش رندر می‌کنیم
    if (previewData) {
        return (
            <AssessmentChat
                initialSessionId={previewData.sessionId}
                initialAssessmentId={previewData.assessmentId}
                initialMessage={previewData.initialMessage}
                initialSettings={previewData.settings}
                isPreviewMode={true} // یک پراپ جدید برای حالت پیش‌نمایش
            />
        );
    }

    return null; // یا یک کامپوننت بازگشت به داشبورد
};

export default AdminAssessmentPreview;
