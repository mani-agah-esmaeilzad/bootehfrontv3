// src/pages/Dashboard.tsx

import { useAssessment, Assessment } from "@/contexts/assessment-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProgressTimeline } from "@/components/ui/progress-timeline";
import { useNavigate } from "react-router-dom";
import { User, LoaderCircle, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { CompetencySummary } from "@/components/ui/CompetencySummary";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

const Dashboard = () => {
    const { user, assessments, isLoading, error, logout } = useAssessment();
    const navigate = useNavigate();

    const handleStartAssessment = (assessment: Assessment) => {
        navigate(`/assessment/start/${assessment.questionnaire_id || assessment.id}`);
    };

    const handleViewResult = (assessment: Assessment) => {
        navigate(`/results/${assessment.id}`);
    };

    const renderDashboardContent = () => {
        // تضمین می‌کند که assessments همیشه یک آرایه است
        const safeAssessments = Array.isArray(assessments) ? assessments : [];
        const completedAssessments = safeAssessments.filter(a => a.status === 'completed');

        return (
            <main className="container mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* ستون اصلی: مسیر ارزیابی */}
                <div className="lg:col-span-2">
                    <Card className="animate-scale-in">
                        <CardHeader>
                            <CardTitle className="text-xl sm:text-2xl">مسیر ارزیابی شما</CardTitle>
                            <CardDescription>
                                برای شروع، روی اولین ارزیابی در دسترس کلیک کنید.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ProgressTimeline items={safeAssessments.map(assessment => ({
                                id: assessment.stringId,
                                title: assessment.title,
                                description: assessment.description,
                                status: assessment.status,
                                onAction: () => {
                                    if (assessment.status === 'current') handleStartAssessment(assessment);
                                    else if (assessment.status === 'completed') handleViewResult(assessment);
                                    else toast.info("برای فعال شدن این مرحله، لطفاً ارزیابی‌های قبلی را تکمیل کنید.");
                                }
                             }))} />
                        </CardContent>
                    </Card>
                </div>

                {/* ستون کناری: خلاصه شایستگی‌ها */}
                <div className="lg:col-span-1">
                     <Card className="animate-scale-in" style={{ animationDelay: '100ms' }}>
                        <CardHeader>
                            <CardTitle className="text-xl sm:text-2xl">خلاصه شایستگی‌ها</CardTitle>
                            <CardDescription>
                                نتایج ارزیابی‌های تکمیل شده شما.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <CompetencySummary completedAssessments={completedAssessments} />
                        </CardContent>
                    </Card>
                </div>
            </main>
        );
    };

    return (
        <div className="min-h-screen bg-gray-50/50 dark:bg-muted/40 font-vazir">
            <header className="bg-background border-b shadow-sm sticky top-0 z-10">
                <div className="container mx-auto px-4 sm:px-6">
                    <div className="flex h-16 items-center justify-between">
                        <div className="flex items-center gap-2 sm:gap-4">
                            <User className="h-7 w-7 sm:h-8 sm:w-8 text-primary" />
                            <div>
                                <h1 className="text-base sm:text-lg font-semibold">
                                    {user ? `${user.firstName} ${user.lastName}` : 'کاربر'}
                                </h1>
                                <p className="text-xs sm:text-sm text-muted-foreground">{user?.email}</p>
                            </div>
                        </div>
                        <Button onClick={logout} variant="outline" size="sm">
                            خروج
                        </Button>
                    </div>
                </div>
            </header>

            {(() => {
                if (isLoading) {
                    return (
                        <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
                            <LoaderCircle className="w-12 h-12 animate-spin text-primary" />
                        </div>
                    );
                }
                
                if (error) {
                    return (
                         <div className="flex flex-col items-center justify-center h-[calc(100vh-4rem)] gap-4 p-4">
                            <Alert variant="destructive" className="max-w-md">
                                <AlertTriangle className="h-4 w-4" />
                                <AlertTitle>خطا در بارگذاری اطلاعات</AlertTitle>
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                            <Button onClick={logout} variant="destructive">خروج و تلاش مجدد</Button>
                        </div>
                    )
                }
                
                return renderDashboardContent();
            })()}
        </div>
    );
};

export default Dashboard;
