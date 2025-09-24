// src/services/apiService.ts

import { LoginInput, RegisterInput, ApiResponse, Questionnaire, Organization } from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// --- توابع کمکی ---

async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  const token = localStorage.getItem('authToken');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });
    const data = await response.json();
    if (!response.ok) {
      if (response.status === 401 && data.message?.includes('منقضی')) {
         localStorage.removeItem('authToken');
         localStorage.removeItem('user');
         localStorage.removeItem('isAdmin');
         window.location.href = '/login'; 
      }
      throw new Error(data.message || 'خطای سرور');
    }
    return data;
  } catch (error) {
    console.error(`خطا در درخواست API به ${endpoint}:`, error);
    throw error;
  }
}

// --- آبجکت اصلی سرویس ---

const apiService = {
  // ... (تمام توابع قبلی بدون تغییر)

  // --- خدمات احراز هویت (Authentication Services) ---
  login: (credentials: LoginInput) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  adminLogin: (credentials: LoginInput) => apiRequest('/admin/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (userData: RegisterInput) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),

  // --- خدمات ارزیابی (Assessment Services) ---
  getAssessmentStatus: () => apiRequest('/assessment/status'),
  startAssessment: (questionnaireId: number) => apiRequest(`/assessment/start/${questionnaireId}`, { method: 'POST' }),
  sendChatMessage: (assessmentId: number, message: string, sessionId: string) => apiRequest(`/assessment/chat/${assessmentId}`, { method: 'POST', body: JSON.stringify({ message, session_id: sessionId }) }),
  getAssessmentResults: (assessmentId: number) => apiRequest(`/assessment/results/${assessmentId}`),
  getSupplementaryQuestions: (assessmentId: number) => apiRequest(`/assessment/supplementary/${assessmentId}`),
  finishAssessment: (assessmentId: number, supplementaryAnswers: object) => apiRequest(`/assessment/finish/${assessmentId}`, { method: 'POST', body: JSON.stringify({ supplementary_answers: supplementaryAnswers }) }),

  // --- خدمات پنل ادمین (Admin Panel Services) ---
  // Users
  getAdminUsers: () => apiRequest('/admin/users'),
  getAdminUserDetail: (userId: number) => apiRequest(`/admin/users/${userId}`),
  updateUserStatus: (userId: number, isActive: boolean) => apiRequest(`/admin/users/${userId}/status`, { method: 'PUT', body: JSON.stringify({ is_active: isActive }) }),
  bulkUploadUsers: async (file: File) => {
    const token = localStorage.getItem('authToken');
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch(`${API_BASE_URL}/admin/users/bulk-upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'خطا در آپلود فایل');
    return data;
  },

  // Questionnaires
  getAdminQuestionnaires: () => apiRequest('/admin/questionnaires'),
  getAdminQuestionnaireDetail: (id: number) => apiRequest(`/admin/questionnaires/${id}`),
  createQuestionnaire: (data: Partial<Questionnaire>) => apiRequest('/admin/questionnaires', { method: 'POST', body: JSON.stringify(data) }),
  updateQuestionnaire: (id: number, data: Partial<Questionnaire>) => apiRequest(`/admin/questionnaires/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  reorderQuestionnaires: (orderedIds: number[]) => apiRequest('/admin/questionnaires/reorder', { method: 'PUT', body: JSON.stringify({ orderedIds }) }),
  
  // ✅ تابع جدید برای پیش‌نمایش اضافه شد
  startAssessmentPreview: (questionnaireId: number) => 
    apiRequest(`/admin/assessment/preview/${questionnaireId}`, { method: 'POST' }),

  // Organizations
  getAdminOrganizations: () => apiRequest('/admin/organizations'),
  getAdminOrganizationDetail: (id: number) => apiRequest(`/admin/organizations/${id}`),
  createOrganization: (data: Partial<Organization>) => apiRequest('/admin/organizations', { method: 'POST', body: JSON.stringify(data) }),
  updateOrganization: (id: number, data: Partial<Organization>) => apiRequest(`/admin/organizations/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteOrganization: (id: number) => apiRequest(`/admin/organizations/${id}`, { method: 'DELETE' }),

  // Reports
  getAdminReports: () => apiRequest('/admin/reports'),
  getAdminReportDetail: (assessmentId: number) => apiRequest(`/admin/reports/${assessmentId}`),
  
  // Export
  exportUserResults: async (userId: number) => {
    // ...
  },
  exportGroupResults: async (userIds: number[]) => {
    // ...
  },
};

export default apiService;
