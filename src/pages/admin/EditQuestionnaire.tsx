// src/pages/admin/EditQuestionnaire.tsx

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { adminService } from '@/services/apiService'; // ✅ اصلاح شد
import { toast } from 'sonner';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import { LoaderCircle, AlertTriangle } from 'lucide-react';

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

export default function EditQuestionnaire() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const questionnaireId = parseInt(id || '0');
  const queryClient = useQueryClient();

  const { data: questionnaireData, isLoading, error } = useQuery({
    queryKey: ['questionnaire', questionnaireId],
    queryFn: () => adminService.getQuestionnaireById(questionnaireId), // ✅ اصلاح شد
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
    mutationFn: (data: QuestionnaireFormValues) => 
      adminService.updateQuestionnaire(questionnaireId, data), // ✅ اصلاح شد
    onSuccess: () => {
      toast.success("پرسشنامه با موفقیت به‌روزرسانی شد.");
      queryClient.invalidateQueries({ queryKey: ['questionnaires'] });
      navigate('/admin/questionnaires');
    },
    onError: (err) => {
      toast.error((err as Error).message || "خطا در به‌روزرسانی");
    }
  });

  const onSubmit = (data: QuestionnaireFormValues) => {
    mutation.mutate(data);
  };

  if (isLoading) return <div className="flex justify-center p-8"><LoaderCircle className="animate-spin" /></div>;
  if (error) return <div className="text-red-500 p-4 bg-red-100 rounded-md"><AlertTriangle className="inline-block ml-2"/>{error.message}</div>;

  const watchHasTimer = form.watch('has_timer');

  return (
    <Card>
      <CardHeader>
        <CardTitle>ویرایش پرسشنامه: {questionnaireData?.data?.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField control={form.control} name="name" render={({ field }) => ( <FormItem> <FormLabel>نام پرسشنامه</FormLabel> <FormControl> <Input {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
            <FormField control={form.control} name="description" render={({ field }) => ( <FormItem> <FormLabel>توضیحات</FormLabel> <FormControl> <Textarea {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
            <FormField control={form.control} name="initial_prompt" render={({ field }) => ( <FormItem> <FormLabel>پرامپت اولیه</FormLabel> <FormControl> <Textarea rows={4} {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
            <FormField control={form.control} name="persona_prompt" render={({ field }) => ( <FormItem> <FormLabel>پرامپت شخصیت</FormLabel> <FormControl> <Textarea rows={6} {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
            <FormField control={form.control} name="analysis_prompt" render={({ field }) => ( <FormItem> <FormLabel>پرامپت تحلیل</FormLabel> <FormControl> <Textarea rows={6} {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
            
            <FormField
              control={form.control}
              name="has_timer"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                  <FormLabel>تایمر فعال باشد؟</FormLabel>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
            
            {watchHasTimer && (
              <FormField control={form.control} name="timer_duration" render={({ field }) => ( <FormItem> <FormLabel>مدت زمان تایمر (دقیقه)</FormLabel> <FormControl> <Input type="number" {...field} /> </FormControl> <FormMessage /> </FormItem> )}/>
            )}
            
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? <LoaderCircle className="animate-spin" /> : "ذخیره تغییرات"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
