// src/pages/admin/AdminUsers.tsx

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '@/services/apiService'; // ✅ اصلاح شد
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoaderCircle, AlertTriangle, Eye, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';

export default function AdminUsers() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: usersResponse, isLoading, error } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: adminService.getUsers, // ✅ اصلاح شد
  });

  const mutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number, isActive: boolean }) => 
      adminService.updateUserStatus(id, isActive), // ✅ اصلاح شد
    onSuccess: () => {
      toast.success("وضعیت کاربر با موفقیت تغییر کرد.");
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
    },
    onError: (err) => {
      toast.error((err as Error).message);
    }
  });

  const handleStatusChange = (userId: number, currentStatus: boolean) => {
    mutation.mutate({ id: userId, isActive: !currentStatus });
  };

  if (isLoading) return <div className="flex justify-center items-center h-64"><LoaderCircle className="w-8 h-8 animate-spin" /></div>;
  if (error) return <div className="text-red-500 p-4 bg-red-100 rounded-md flex items-center gap-2"><AlertTriangle /> {error.message}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">مدیریت کاربران</h1>
      <Card>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>نام و نام خانوادگی</TableHead>
                <TableHead>نام کاربری</TableHead>
                <TableHead>ایمیل</TableHead>
                <TableHead>وضعیت</TableHead>
                <TableHead>عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {usersResponse?.data?.map((user: any) => (
                <TableRow key={user.id}>
                  <TableCell>{user.first_name} {user.last_name}</TableCell>
                  <TableCell>{user.username}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={user.is_active}
                        onCheckedChange={() => handleStatusChange(user.id, user.is_active)}
                        disabled={mutation.isPending}
                      />
                      <Badge variant={user.is_active ? 'default' : 'destructive'}>
                        {user.is_active ? 'فعال' : 'غیرفعال'}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="space-x-2">
                    <Button variant="outline" size="sm" onClick={() => navigate(`/admin/users/${user.id}`)}>
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="destructive" size="sm">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
