// src/pages/admin/AdminQuestionnaires.tsx

import { useQuery } from '@tanstack/react-query';
import { adminService } from '@/services/apiService'; // ✅ اصلاح شد
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { LoaderCircle, AlertTriangle, ListChecks, PlusCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AdminQuestionnaires() {
  const navigate = useNavigate();
  const { data, isLoading, error } = useQuery({
    queryKey: ['adminQuestionnaires'],
    queryFn: adminService.getQuestionnaires, // ✅ اصلاح شد
  });

  if (isLoading) return <div className="flex justify-center items-center h-64"><LoaderCircle className="w-8 h-8 animate-spin" /></div>;
  if (error) return <div className="text-red-500 p-4 bg-red-100 rounded-md flex items-center gap-2"><AlertTriangle /> {error.message}</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">مدیریت پرسشنامه‌ها</h1>
        <Button onClick={() => navigate('/admin/questionnaires/new')}>
          <PlusCircle className="w-4 h-4 ml-2" />
          ایجاد پرسشنامه جدید
        </Button>
      </div>
      <Card>
        <CardContent className="p-4">
          <ul className="space-y-3">
            {data?.data?.map((q: any) => (
              <li key={q.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-md">
                <div className="flex items-center gap-3">
                  <ListChecks className="w-5 h-5 text-primary" />
                  <span className="font-medium">{q.name}</span>
                </div>
                <div className="space-x-2">
                  <Button variant="outline" size="sm" onClick={() => navigate(`/admin/questionnaires/preview/${q.id}`)}>پیش‌نمایش</Button>
                  <Button variant="secondary" size="sm" onClick={() => navigate(`/admin/questionnaires/edit/${q.id}`)}>ویرایش</Button>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
