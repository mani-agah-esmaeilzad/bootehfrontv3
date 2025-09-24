// src/App.tsx

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';

// Import Pages
import Index from './pages/Index';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AssessmentChat from './pages/AssessmentChat';
import Results from './pages/Results';
import SupplementaryQuestions from './pages/SupplementaryQuestions';
import NotFound from './pages/NotFound';

// Import Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminQuestionnaires from './pages/admin/AdminQuestionnaires';
import AdminReports from './pages/admin/AdminReports';
import NewQuestionnaire from './pages/admin/NewQuestionnaire'; // <-- ایمپورت کامپوننت جدید
import EditQuestionnaire from './pages/admin/EditQuestionnaire'; // <-- ایمپورت کامپوننت ویرایش

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <Routes>
            {/* User Routes */}
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/assessment/:id" element={<AssessmentChat />} />
            <Route path="/results/:id" element={<Results />} />
            <Route path="/supplementary/:id" element={<SupplementaryQuestions />} />

            {/* Admin Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="questionnaires" element={<AdminQuestionnaires />} />
              
              {/* ✅ مسیرهای جدید در اینجا اضافه شدند */}
              <Route path="questionnaires/new" element={<NewQuestionnaire />} />
              <Route path="questionnaires/edit/:id" element={<EditQuestionnaire />} />

              <Route path="reports" element={<AdminReports />} />
            </Route>

            {/* Not Found Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
        <Toaster richColors position="bottom-right" />
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
