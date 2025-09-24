// src/pages/admin/AdminUsers.tsx

import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, FileDown, PlusCircle, Upload, Eye, LoaderCircle, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
// ✅ تغییر اصلی اینجاست: فقط یک import به صورت default
import apiService from '@/services/apiService';
import { useNavigate } from 'react-router-dom';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent } from '@/components/ui/card';

interface User {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    email: string;
    created_at: string;
    is_active: boolean;
}

const AdminUsers = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const { data: usersResponse, isLoading, isError, error } = useQuery({
        queryKey: ['adminUsers'],
        // ✅ فراخوانی صحیح تابع
        queryFn: apiService.getAdminUsers,
    });

    const statusMutation = useMutation({
        mutationFn: ({ userId, isActive }: { userId: number, isActive: boolean }) =>
            // ✅ فراخوانی صحیح تابع
            apiService.updateUserStatus(userId, isActive),
        onSuccess: (data) => {
            toast.success(data.message);
            queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
        },
        onError: (error) => {
            toast.error(error.message);
        },
    });

    const uploadMutation = useMutation({
        // ✅ فراخوانی صحیح تابع
        mutationFn: (file: File) => apiService.bulkUploadUsers(file),
        onSuccess: (data) => {
            toast.success(data.message);
            if (data.errors && data.errors.length > 0) {
                toast.warning(`برخی ردیف‌ها با خطا مواجه شدند: ${data.errors.join(', ')}`);
            }
            queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
        },
        onError: (error) => {
            toast.error(error.message);
        }
    });

    const handleStatusChange = (userId: number, currentStatus: boolean) => {
        statusMutation.mutate({ userId, isActive: !currentStatus });
    };

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            uploadMutation.mutate(file);
        }
    };
    
    const users: User[] = usersResponse?.data || [];

    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="flex items-center justify-center p-10">
                    <LoaderCircle className="w-8 h-8 animate-spin text-primary" />
                    <p className="mr-2">در حال بارگذاری کاربران...</p>
                </div>
            );
        }

        if (isError) {
            return (
                <Alert variant="destructive" className="m-4">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>خطا</AlertTitle>
                    <AlertDescription>{error.message}</AlertDescription>
                </Alert>
            );
        }

        if (users.length === 0) {
            return (
                <div className="text-center p-10 text-muted-foreground">
                    هیچ کاربری یافت نشد.
                </div>
            );
        }

        return (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>نام کاربری</TableHead>
                        <TableHead>نام کامل</TableHead>
                        <TableHead>ایمیل</TableHead>
                        <TableHead>تاریخ عضویت</TableHead>
                        <TableHead>وضعیت</TableHead>
                        <TableHead className="text-right">عملیات</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.map((user) => (
                        <TableRow key={user.id}>
                            <TableCell className="font-medium">{user.username}</TableCell>
                            <TableCell>{`${user.first_name} ${user.last_name}`}</TableCell>
                            <TableCell>{user.email}</TableCell>
                            <TableCell>{new Date(user.created_at).toLocaleDateString('fa-IR')}</TableCell>
                            <TableCell>
                                <div className='flex items-center gap-2'>
                                    <Switch
                                        checked={user.is_active}
                                        onCheckedChange={() => handleStatusChange(user.id, user.is_active)}
                                        aria-readonly
                                    />
                                    <Badge variant={user.is_active ? 'default' : 'destructive'}>
                                        {user.is_active ? 'فعال' : 'غیرفعال'}
                                    </Badge>
                                </div>
                            </TableCell>
                            <TableCell className="text-right">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem onClick={() => navigate(`/admin/users/${user.id}`)}>
                                            <Eye className="ml-2 h-4 w-4" />
                                            مشاهده جزئیات
                                        </DropdownMenuItem>
                                        <DropdownMenuItem>
                                            <FileDown className="ml-2 h-4 w-4" />
                                            خروجی اکسل
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        );
    };

    return (
        <div className="p-4 md:p-6">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-semibold">مدیریت کاربران</h1>
                <div>
                     <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        className="hidden"
                        accept=".xlsx, .xls"
                    />
                    <Button onClick={() => fileInputRef.current?.click()} variant="outline" className="ml-2">
                        <Upload className="mr-2 h-4 w-4" />
                        آپلود گروهی (اکسل)
                    </Button>
                    <Button disabled>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        افزودن کاربر جدید
                    </Button>
                </div>
            </div>
            <Card>
                <CardContent className="p-0">
                    {renderContent()}
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminUsers;
