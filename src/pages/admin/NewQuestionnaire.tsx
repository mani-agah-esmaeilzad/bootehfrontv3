// src/pages/admin/NewQuestionnaire.tsx

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiService from '@/services/apiService';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { LoaderCircle } from 'lucide-react';

const questionnaireSchema = z.object({
  name: z.string().min(3, "نام پرسشنامه حداقل باید ۳ کاراکتر باشد"),
  description: z.string().optional().nullable(),
  initial_prompt: z.string().min(20, "پرامپت اولیه باید حداقل ۲۰ کاراکتر باشد"),
  persona_prompt: z.string().min(20, "پرامپت شخصیت اصلی باید حداقل ۲۰ کاراکتر باشد"),
  analysis_prompt: z.string().min(20, "پرامپت تحلیل نهایی باید حداقل ۲۰ کاراکتر باشد"),
  has_timer: z.boolean().default(false),
  timer_duration: z.coerce.number().optional().nullable(),
  secondary_persona_name: z.string().optional().nullable(),
  secondary_persona_prompt: z.string().optional().nullable(),
});

type QuestionnaireFormValues = z.infer<typeof questionnaireSchema>;

const NewQuestionnaire = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const form = useForm<QuestionnaireFormValues>({
        resolver: zodResolver(questionnaireSchema),
        defaultValues: {
            name: '',
            description: '',
            initial_prompt: '',
            persona_prompt: '',
            analysis_prompt: '',
            has_timer: false,
            timer_duration: 15,
            secondary_persona_name: '',
            secondary_persona_prompt: '',
        },
    });

    const mutation = useMutation({
        mutationFn: (values: QuestionnaireFormValues) => 
            apiService.createQuestionnaire(values),
        onSuccess: () => {
            toast.success("پرسشنامه با موفقیت ایجاد شد.");
            queryClient.invalidateQueries({ queryKey: ['adminQuestionnaires'] });
            navigate('/admin/questionnaires');
        },
        onError: (err: any) => {
            toast.error(`خطا در ایجاد پرسشنامه: ${err.message}`);
        }
    });

    const onSubmit = (values: QuestionnaireFormValues) => {
        mutation.mutate(values);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>ایجاد پرسشنامه جدید</CardTitle>
                <CardDescription>جزئیات پرسشنامه جدید را در اینجا وارد کنید.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField control={form.control} name="name" render={({ field }) => ( <FormItem> <FormLabel>نام پرسشنامه</FormLabel> <FormControl> <Input {...field} /> </FormControl> <FormMessage /> </FormItem> )} />
                        <FormField control={form.control} name="description" render={({ field }) => ( <FormItem> <FormLabel>توضیحات</FormLabel> <FormControl> <Textarea {...field} /> </FormControl> <FormMessage /> </FormItem> )} />
                        <FormField control={form.control} name="initial_prompt" render={({ field }) => ( <FormItem> <FormLabel>پیام خوش‌آمدگویی (نقش اول)</FormLabel> <FormControl> <Textarea rows={4} {...field} /> </FormControl> <FormMessage /> </FormItem> )} />
                        <FormField control={form.control} name="persona_prompt" render={({ field }) => ( <FormItem> <FormLabel>پرامپت شخصیت اصلی (نقش دوم)</FormLabel> <FormControl> <Textarea rows={6} {...field} /> </FormControl> <FormMessage /> </FormItem> )} />
                        <FormField control={form.control} name="secondary_persona_name" render={({ field }) => ( <FormItem> <FormLabel>نام شخصیت دوم (اختیاری)</FormLabel> <FormControl> <Input {...field} /> </FormControl> <FormMessage /> </FormItem> )} />
                        <FormField control={form.control} name="secondary_persona_prompt" render={({ field }) => ( <FormItem> <FormLabel>پرامپت شخصیت دوم (اختیاری)</FormLabel> <FormControl> <Textarea rows={4} {...field} /> </FormControl> <FormMessage /> </FormItem> )} />
                        <FormField control={form.control} name="analysis_prompt" render={({ field }) => ( <FormItem> <FormLabel>پرامپت تحلیل نهایی</FormLabel> <FormControl> <Textarea rows={6} {...field} /> </FormControl> <FormMessage /> </FormItem> )} />
                        
                        <div className="flex items-center space-x-4 space-x-reverse rounded-md border p-4">
                            <FormField control={form.control} name="has_timer" render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between w-full">
                                    <FormLabel>تایمر فعال باشد؟</FormLabel>
                                    <FormControl>
                                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                                    </FormControl>
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="timer_duration" render={({ field }) => (
                                <FormItem className={form.watch('has_timer') ? '' : 'hidden'}>
                                    <FormLabel>مدت زمان (دقیقه)</FormLabel>
                                    <FormControl>
                                        <Input type="number" {...field} />
                                    </FormControl>
                                </FormItem>
                            )} />
                        </div>

                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => navigate('/admin/questionnaires')}> انصراف </Button>
                            <Button type="submit" disabled={mutation.isPending}>
                                {mutation.isPending && <LoaderCircle className="ml-2 h-4 w-4 animate-spin" />}
                                ایجاد پرسشنامه
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
};

export default NewQuestionnaire;
