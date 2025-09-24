// src/pages/Register.tsx

import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { toast } from 'sonner';
import { authService } from '@/services/apiService'; // ✅ اصلاح شد: ایمپورت نام‌گذاری شده
import { useAuth } from "@/contexts/AuthContext";

// Schema for registration form validation
const registerSchema = z.object({
    first_name: z.string().min(2, "نام حداقل باید 2 کاراکتر باشد"),
    last_name: z.string().min(2, "نام خانوادگی حداقل باید 2 کاراکتر باشد"),
    username: z.string().min(3, "نام کاربری حداقل باید 3 کاراکتر باشد"),
    email: z.string().email("ایمیل معتبر نیست"),
    password: z.string().min(6, "رمز عبور حداقل باید 6 کاراکتر باشد"),
    password_confirmation: z.string()
}).refine(data => data.password === data.password_confirmation, {
    message: "رمزهای عبور یکسان نیستند",
    path: ["password_confirmation"],
});

type RegisterInput = z.infer<typeof registerSchema>;

export default function Register() {
  const navigate = useNavigate();
  const { setToken, setUser } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const mutation = useMutation({
    mutationFn: authService.register, // ✅ اصلاح شد: استفاده از authService.register
    onSuccess: (data) => {
        if(data.success) {
            toast.success("ثبت نام با موفقیت انجام شد!");
            setToken(data.data.token);
            setUser(data.data.user);
            navigate('/dashboard');
        }
    },
    onError: (error) => {
      toast.error(error.message || "خطا در ثبت نام. لطفاً دوباره تلاش کنید.");
    },
  });

  const onSubmit = (data: RegisterInput) => {
    mutation.mutate(data);
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <Card className="mx-auto max-w-sm">
        <CardHeader>
          <CardTitle className="text-xl">ثبت نام</CardTitle>
          <CardDescription>
            برای ساخت حساب کاربری اطلاعات زیر را وارد کنید
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="first-name">نام</Label>
                <Input id="first-name" placeholder="مثلا: علی" {...register("first_name")} required />
                {errors.first_name && <p className="text-red-500 text-sm">{errors.first_name.message}</p>}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="last-name">نام خانوادگی</Label>
                <Input id="last-name" placeholder="مثلا: محمدی" {...register("last_name")} required />
                {errors.last_name && <p className="text-red-500 text-sm">{errors.last_name.message}</p>}
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="username">نام کاربری</Label>
              <Input id="username" placeholder="نام کاربری شما" {...register("username")} required />
              {errors.username && <p className="text-red-500 text-sm">{errors.username.message}</p>}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">ایمیل</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                {...register("email")}
                required
              />
              {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">رمز عبور</Label>
              <Input id="password" type="password" {...register("password")} required />
              {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password_confirmation">تکرار رمز عبور</Label>
              <Input id="password_confirmation" type="password" {...register("password_confirmation")} required />
              {errors.password_confirmation && <p className="text-red-500 text-sm">{errors.password_confirmation.message}</p>}
            </div>
            <Button type="submit" className="w-full" disabled={mutation.isPending}>
              {mutation.isPending ? "در حال ایجاد حساب..." : "ایجاد حساب کاربری"}
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            از قبل حساب کاربری دارید؟{" "}
            <Link to="/login" className="underline">
              ورود
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
