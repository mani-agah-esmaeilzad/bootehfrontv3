// src/services/apiService.ts

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token') || localStorage.getItem('admin_token');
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
      throw new Error(data.message || 'یک خطای ناشناخته در سرور رخ داد');
    }
    return data;
  } catch (error) {
    console.error(`خطا در درخواست API به مسیر ${endpoint}:`, error);
    if (error instanceof SyntaxError) {
      throw new Error('پاسخ دریافت شده از سرور معتبر نیست. لطفاً آدرس API را بررسی کنید.');
    }
    throw error;
  }
}

// =================================================================
// سرویس‌های مربوط به کاربران (User)
// =================================================================
export const authService = {
  login: (credentials: object) => apiRequest<any>('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (userData: object) => apiRequest<any>('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  logout: () => apiRequest<any>('/auth/logout', { method: 'POST' })
};

// =================================================================
// سرویس‌های مربوط به ارزیابی (Assessment)
// =================================================================
export const assessmentService = {
    getStatus: () => apiRequest<any>('/assessment/status'),
    start: (questionnaireId: number) => apiRequest<any>(`/assessment/start/${questionnaireId}`, { method: 'POST' }),
    sendMessage: (assessmentId: number, sessionId: string, message: string) => apiRequest<any>(`/assessment/chat/${assessmentId}`, { method: 'POST', body: JSON.stringify({ session_id: sessionId, message }) }),
    getSupplementaryQuestions: (assessmentId: number) => apiRequest<any>(`/assessment/supplementary/${assessmentId}`),
    finish: (assessmentId: number, supplementaryAnswers: object) => apiRequest<any>(`/assessment/finish/${assessmentId}`, { method: 'POST', body: JSON.stringify({ supplementary_answers: supplementaryAnswers }) }),
    getResults: (assessmentId: number) => apiRequest<any>(`/assessment/results/${assessmentId}`),
};

// =================================================================
// سرویس‌های مربوط به پنل مدیریت (Admin)
// =================================================================
export const adminService = {
  login: (credentials: { username: string; password: string }) => apiRequest<{ success: boolean; data: { token: string } }>('/admin/login', { method: 'POST', body: JSON.stringify(credentials) }),
  
  // Users
  getUsers: () => apiRequest<any>('/admin/users'),
  getUserById: (id: number) => apiRequest<any>(`/admin/users/${id}`),
  updateUserStatus: (id: number, isActive: boolean) => apiRequest<any>(`/admin/users/${id}/status`, { method: 'PUT', body: JSON.stringify({ is_active: isActive }) }),

  // Questionnaires
  getQuestionnaires: () => apiRequest<any>('/admin/questionnaires'),
  getQuestionnaireById: (id: number) => apiRequest<any>(`/admin/questionnaires/${id}`), // <-- تابع جدید
  createQuestionnaire: (data: object) => apiRequest<any>('/admin/questionnaires', { method: 'POST', body: JSON.stringify(data) }), // <-- تابع جدید
  updateQuestionnaire: (id: number, data: object) => apiRequest<any>(`/admin/questionnaires/${id}`, { method: 'PUT', body: JSON.stringify(data) }), // <-- تابع جدید

  // Reports
  getReports: () => apiRequest<any>('/admin/reports'),
  getReportById: (id: number) => apiRequest<any>(`/admin/reports/${id}`),
};
