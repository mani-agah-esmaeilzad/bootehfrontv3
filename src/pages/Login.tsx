// src/pages/Login.tsx

import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from 'sonner';
import { authService } from '@/services/apiService';
import { useAuth } from "@/contexts/AuthContext";

const loginSchema = z.object({
  username: z.string().min(3, "نام کاربری باید حداقل 3 کاراکتر باشد"),
  password: z.string().min(6, "رمز عبور باید حداقل 6 کاراکتر باشد"),
});

type LoginInput = z.infer<typeof loginSchema>;

export default function Login() {
  const navigate = useNavigate();
  const { setToken, setUser } = useAuth();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const mutation = useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
        if(data.success) {
            toast.success("ورود با موفقیت انجام شد!");
            // ✅ این توابع به صورت خودکار توکن ادمین را پاک می‌کنند
            setToken(data.data.token);
            setUser(data.data.user);
            navigate('/dashboard');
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
    <div className="flex items-center justify-center min-h-screen">
      <Card className="mx-auto max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">ورود</CardTitle>
          <CardDescription>
            برای ورود به حساب کاربری خود ایمیل و رمز عبور را وارد کنید
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="username">نام کاربری یا ایمیل</Label>
              <Input id="username" type="text" placeholder="نام کاربری یا ایمیل" {...register("username")} required />
              {errors.username && <p className="text-red-500 text-sm">{errors.username.message}</p>}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">رمز عبور</Label>
              <Input id="password" type="password" {...register("password")} required />
              {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
            </div>
            <Button type="submit" className="w-full" disabled={mutation.isPending}>
              {mutation.isPending ? "در حال ورود..." : "ورود"}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            حساب کاربری ندارید؟{" "}
            <Link to="/register" className="underline">
              ثبت نام
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
