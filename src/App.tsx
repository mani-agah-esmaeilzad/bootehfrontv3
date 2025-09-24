// src/App.tsx

import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAssessment } from './contexts/assessment-context';

// User Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AssessmentChat from './pages/AssessmentChat';
import Transition from './pages/Transition';
import Results from './pages/Results';
import SupplementaryQuestions from './pages/SupplementaryQuestions';
import NotFound from './pages/NotFound';
import Index from './pages/Index';
import OrgPanel from './pages/OrgPanel';

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
// ✅ تغییر اصلی اینجاست: مسیر ایمپورت اصلاح شد
import AdminLayout from '@/pages/admin/AdminLayout'; 
import AdminUsers from './pages/admin/AdminUsers';
import AdminQuestionnaires from './pages/admin/AdminQuestionnaires';
import NewQuestionnaire from './pages/admin/NewQuestionnaire';
import EditQuestionnaire from './pages/admin/EditQuestionnaire';
import AdminReports from './pages/admin/AdminReports';
import AdminReportDetail from './pages/admin/AdminReportDetail';
import AdminOrganizations from './pages/admin/AdminOrganizations';
import AdminUserDetail from './pages/admin/AdminUserDetail';
import AdminAssessmentPreview from './pages/admin/AdminAssessmentPreview';


// کامپوننت برای محافظت از مسیرهای خصوصی کاربر
const PrivateRoute = () => {
    const { isAuthenticated, isAdmin } = useAssessment();
    if (!isAuthenticated || isAdmin) {
        return <Navigate to="/login" replace />;
    }
    return <Outlet />;
};

// کامپوننت برای محافظت از مسیرهای خصوصی ادمین
const AdminRoute = () => {
    const { isAuthenticated, isAdmin } = useAssessment();
    if (!isAuthenticated || !isAdmin) {
        return <Navigate to="/admin/login" replace />;
    }
    return <AdminLayout><Outlet /></AdminLayout>;
};

function App() {
    return (
        <Router>
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Index />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/org/:slug" element={<OrgPanel />} />

                {/* User Private Routes */}
                <Route element={<PrivateRoute />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/assessment/start/:id" element={<Transition />} />
                    <Route path="/assessment/chat/:id" element={<AssessmentChat />} />
                    <Route path="/assessment/supplementary/:id" element={<SupplementaryQuestions />} />
                    <Route path="/results/:id" element={<Results />} />
                </Route>
                
                {/* Admin Private Routes */}
                <Route element={<AdminRoute />}>
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="/admin/users" element={<AdminUsers />} />
                    <Route path="/admin/users/:id" element={<AdminUserDetail />} />
                    <Route path="/admin/questionnaires" element={<AdminQuestionnaires />} />
                    <Route path="/admin/questionnaires/new" element={<NewQuestionnaire />} />
                    <Route path="/admin/questionnaires/:id/edit" element={<EditQuestionnaire />} />
                    <Route path="/admin/questionnaires/:id/preview" element={<AdminAssessmentPreview />} />
                    <Route path="/admin/reports" element={<AdminReports />} />
                    <Route path="/admin/reports/:id" element={<AdminReportDetail />} />
                    <Route path="/admin/organizations" element={<AdminOrganizations />} />
                </Route>

                {/* Not Found Route */}
                <Route path="*" element={<NotFound />} />
            </Routes>
        </Router>
    );
}

export default App;
