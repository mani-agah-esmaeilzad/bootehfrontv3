// src/main.tsx

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AssessmentProvider } from './contexts/assessment-context.tsx';
import { Toaster } from "@/components/ui/sonner"

// ۱. یک نمونه از QueryClient ایجاد می‌کنیم
const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* ۲. کل برنامه را با QueryClientProvider پوشش می‌دهیم */}
    <QueryClientProvider client={queryClient}>
      <AssessmentProvider>
        <App />
        <Toaster richColors position="bottom-right" />
      </AssessmentProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
