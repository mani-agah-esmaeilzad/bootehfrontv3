// src/pages/admin/AdminLogin.tsx

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { adminService } from "@/services/apiService";
import { useAuth } from "@/contexts/AuthContext";

const loginSchema = z.object({
  username: z.string().min(3, "نام کاربری حداقل باید ۳ کاراکتر باشد"),
  password: z.string().min(6, "رمز عبور حداقل باید ۶ کاراکتر باشد"),
});

type LoginInput = z.infer<typeof loginSchema>;

export default function AdminLogin() {
  const navigate = useNavigate();
  const { setAdminToken } = useAuth();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const mutation = useMutation({
    mutationFn: adminService.login,
    onSuccess: (data) => {
      if (data.success) {
        toast.success("ورود با موفقیت انجام شد. در حال انتقال به پنل مدیریت...");
        // ✅ این تابع به صورت خودکار توکن کاربر عادی را پاک می‌کند
        setAdminToken(data.data.token);
        
        setTimeout(() => {
            navigate("/admin/dashboard");
        }, 1000);
      }
    },
    onError: (error) => {
      toast.error((error as Error).message || "نام کاربری یا رمز عبور اشتباه است.");
    },
  });

  const onSubmit = (data: LoginInput) => {
    mutation.mutate(data);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
      <Card className="mx-auto max-w-sm w-full">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">ورود به پنل مدیریت</CardTitle>
          <CardDescription className="text-center">
            برای دسترسی به پنل، اطلاعات خود را وارد کنید
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="username">نام کاربری</Label>
              <Input id="username" type="text" placeholder="مثلا: admin" {...register("username")} required />
              {errors.username && <p className="text-red-500 text-sm mt-1">{errors.username.message}</p>}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">رمز عبور</Label>
              <Input id="password" type="password" {...register("password")} required />
               {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
            </div>
            <Button type="submit" className="w-full mt-2" disabled={mutation.isPending}>
              {mutation.isPending ? "در حال بررسی..." : "ورود"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
