// src/pages/admin/AdminUserDetail.tsx

import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { adminService } from '@/services/apiService'; // ✅ اصلاح شد
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LoaderCircle, AlertTriangle, ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function AdminUserDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const userId = parseInt(id || "0");

  const { data: userResponse, isLoading, error } = useQuery({
    queryKey: ['adminUser', userId],
    queryFn: () => adminService.getUserById(userId), // ✅ اصلاح شد
    enabled: !!userId,
  });

  if (isLoading) return <div className="flex justify-center items-center h-64"><LoaderCircle className="w-8 h-8 animate-spin" /></div>;
  if (error) return <div className="text-red-500 p-4 bg-red-100 rounded-md flex items-center gap-2"><AlertTriangle /> {error.message}</div>;

  const user = userResponse?.data;

  return (
    <div>
        <Button variant="outline" onClick={() => navigate(-1)} className="mb-4">
            <ArrowLeft className="w-4 h-4 ml-2" />
            بازگشت به لیست کاربران
        </Button>
        <Card>
            <CardHeader>
                <CardTitle>جزئیات کاربر: {user?.first_name} {user?.last_name}</CardTitle>
                <CardDescription>@{user?.username}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <p><strong>ایمیل:</strong> {user?.email}</p>
                <p><strong>وضعیت:</strong> 
                    <Badge variant={user?.is_active ? 'default' : 'destructive'} className="mr-2">
                        {user?.is_active ? 'فعال' : 'غیرفعال'}
                    </Badge>
                </p>
                <p><strong>تاریخ عضویت:</strong> {new Date(user?.created_at).toLocaleDateString('fa-IR')}</p>
                {/* Add other user details here if needed */}
            </CardContent>
        </Card>
    </div>
  );
}
