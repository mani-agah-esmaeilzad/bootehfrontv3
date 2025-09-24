// src/pages/admin/NewQuestionnaire.tsx

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import { useMutation } from '@tanstack/react-query';
import { adminService } from '@/services/apiService'; // <-- ایمپورت سرویس صحیح
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';

// Schema for form validation
const questionnaireSchema = z.object({
  name: z.string().min(3, "نام پرسشنامه حداقل باید ۳ کاراکتر باشد"),
  description: z.string().optional(),
  initial_prompt: z.string().min(20, "پرامپت اولیه حداقل باید ۲۰ کاراکتر باشد"),
  persona_prompt: z.string().min(20, "پرامپت شخصیت حداقل باید ۲۰ کاراکتر باشد"),
  analysis_prompt: z.string().min(20, "پرامپت تحلیل حداقل باید ۲۰ کاراکتر باشد"),
  has_timer: z.boolean().default(false),
  timer_duration: z.coerce.number().optional(),
});

type QuestionnaireFormValues = z.infer<typeof questionnaireSchema>;

export default function NewQuestionnaire() {
  const navigate = useNavigate();
  const form = useForm<QuestionnaireFormValues>({
    resolver: zodResolver(questionnaireSchema),
    defaultValues: {
      has_timer: false,
      timer_duration: 15,
    },
  });

  const mutation = useMutation({
    // ✅ استفاده از تابع صحیح از adminService
    mutationFn: (data: QuestionnaireFormValues) => adminService.createQuestionnaire(data),
    onSuccess: () => {
      toast.success("پرسشنامه با موفقیت ایجاد شد.");
      navigate('/admin/questionnaires');
    },
    onError: (error) => {
      toast.error(error.message || "خطا در ایجاد پرسشنامه");
    }
  });

  const onSubmit = (data: QuestionnaireFormValues) => {
    mutation.mutate(data);
  };

  const watchHasTimer = form.watch('has_timer');

  return (
    <Card>
      <CardHeader>
        <CardTitle>ایجاد پرسشنامه جدید</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>نام پرسشنامه</FormLabel>
                  <FormControl>
                    <Input placeholder="مثلا: ارزیابی مهارت حل مسئله" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* Other form fields follow the same pattern */}
            <FormField control={form.control} name="description" render={({ field }) => ( <FormItem> <FormLabel>توضیحات (اختیاری)</FormLabel> <FormControl> <Textarea placeholder="توضیح مختصری درباره این پرسشنامه" {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
            <FormField control={form.control} name="initial_prompt" render={({ field }) => ( <FormItem> <FormLabel>پرامپت اولیه (پیام خوش‌آمدگویی)</FormLabel> <FormControl> <Textarea rows={4} placeholder="سلام {user_name} عزیز..." {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
            <FormField control={form.control} name="persona_prompt" render={({ field }) => ( <FormItem> <FormLabel>پرامپت شخصیت مصاحبه‌گر</FormLabel> <FormControl> <Textarea rows={6} placeholder="شما یک مدیر منابع انسانی با تجربه به نام ..." {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
            <FormField control={form.control} name="analysis_prompt" render={({ field }) => ( <FormItem> <FormLabel>پرامپت تحلیل نهایی</FormLabel> <FormControl> <Textarea rows={6} placeholder="بر اساس تاریخچه مکالمه، کاربر را بر اساس فاکتورهای زیر..." {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
            
            <FormField
              control={form.control}
              name="has_timer"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                  <div className="space-y-0.5">
                    <FormLabel>تایمر فعال باشد؟</FormLabel>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            
            {watchHasTimer && (
              <FormField
                control={form.control}
                name="timer_duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>مدت زمان تایمر (به دقیقه)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? <LoaderCircle className="animate-spin" /> : "ایجاد پرسشنامه"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
