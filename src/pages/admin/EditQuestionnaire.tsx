// src/pages/admin/EditQuestionnaire.tsx

import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import apiService from '@/services/apiService';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { LoaderCircle, AlertTriangle } from 'lucide-react';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

// Schema به حالت اولیه بازگشت (بدون category)
const questionnaireSchema = z.object({
  name: z.string().min(3, "نام پرسشنامه حداقل باید ۳ کاراکتر باشد"),
  description: z.string().optional().nullable(),
  initial_prompt: z.string().min(20, "پرامپت اولیه باید حداقل ۲۰ کاراکتر باشد"),
  persona_prompt: z.string().min(20, "پرامپت شخصیت باید حداقل ۲۰ کاراکتر باشد"),
  analysis_prompt: z.string().min(20, "پرامپت تحلیل باید حداقل ۲۰ کاراکتر باشد"),
  has_timer: z.boolean().default(false),
  timer_duration: z.coerce.number().optional().nullable(),
});

type QuestionnaireFormValues = z.infer<typeof questionnaireSchema>;

const EditQuestionnaire = () => {
    const { id } = useParams<{ id: string }>();
    const questionnaireId = Number(id);
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { data: questionnaireData, isLoading, isError, error } = useQuery({
        queryKey: ['adminQuestionnaireDetail', questionnaireId],
        queryFn: () => apiService.getAdminQuestionnaireDetail(questionnaireId),
        enabled: !!questionnaireId,
    });

    const form = useForm<QuestionnaireFormValues>({
        resolver: zodResolver(questionnaireSchema),
    });

    useEffect(() => {
        if (questionnaireData?.data) {
            form.reset(questionnaireData.data);
        }
    }, [questionnaireData, form]);
    
    const mutation = useMutation({
        mutationFn: (values: QuestionnaireFormValues) => 
            apiService.updateQuestionnaire(questionnaireId, values),
        onSuccess: () => {
            toast.success("پرسشنامه با موفقیت به‌روزرسانی شد.");
            queryClient.invalidateQueries({ queryKey: ['adminQuestionnaires'] });
            navigate('/admin/questionnaires');
        },
        onError: (err: any) => {
            toast.error(`خطا در به‌روزرسانی: ${err.message}`);
        }
    });

    const onSubmit = (values: QuestionnaireFormValues) => {
        mutation.mutate(values);
    };

    if (isLoading) {
        return (
            <div className="space-y-4 p-6 animate-pulse">
                <Skeleton className="h-8 w-1/3 rounded-lg" />
                <Skeleton className="h-6 w-2/3 rounded-lg" />
            </div>
        );
    }

    if (isError) {
         return (
            <div className="p-6">
                <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>خطا در بارگذاری اطلاعات</AlertTitle>
                    <AlertDescription>{error.message}</AlertDescription>
                </Alert>
            </div>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>ویرایش پرسشنامه</CardTitle>
                <CardDescription>جزئیات پرسشنامه «{questionnaireData?.data?.name}» را تغییر دهید.</CardDescription>
            </CardHeader>
            <CardContent>
                {questionnaireData?.data && (
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            {/* ... فیلدها بدون category ... */}
                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" onClick={() => navigate('/admin/questionnaires')}> انصراف </Button>
                                <Button type="submit" disabled={mutation.isPending}>
                                    {mutation.isPending && <LoaderCircle className="ml-2 h-4 w-4 animate-spin" />}
                                    ذخیره تغییرات
                                </Button>
                            </div>
                        </form>
                    </Form>
                )}
            </CardContent>
        </Card>
    );
};

export default EditQuestionnaire;
