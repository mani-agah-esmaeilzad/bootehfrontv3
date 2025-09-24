// src/contexts/assessment-context.tsx

import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
// ✅ اصلاح شد: ایمپورت به صورت نام‌گذاری شده
import { assessmentService } from "@/services/apiService";

export interface Competency {
  factor: string;
  score: number;
  justification: string;
}

export interface AssessmentResult {
  total_score: number;
  interpretation: string;
  details: Competency[];
}

interface AssessmentState {
  assessments: any[];
  currentAssessment: any | null;
  isLoading: boolean;
  error: Error | null;
  fetchAssessments: () => Promise<void>;
  startAssessment: (id: number) => Promise<any>;
  getResults: (id: number) => Promise<AssessmentResult | null>;
}

const AssessmentContext = createContext<AssessmentState | undefined>(undefined);

export const AssessmentProvider = ({ children }: { children: ReactNode }) => {
  const [assessments, setAssessments] = useState<any[]>([]);
  const [currentAssessment, setCurrentAssessment] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchAssessments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // ✅ اصلاح شد: استفاده از assessmentService
      const response = await assessmentService.getStatus();
      if (response.success) {
        setAssessments(response.data);
      } else {
        throw new Error(response.message || 'Failed to fetch assessments');
      }
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const startAssessment = useCallback(async (id: number) => {
    setIsLoading(true);
    setError(null);
    try {
      // ✅ اصلاح شد: استفاده از assessmentService
      const response = await assessmentService.start(id);
      if (response.success) {
        setCurrentAssessment(response.data);
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to start assessment');
      }
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getResults = useCallback(async (id: number) => {
    setIsLoading(true);
    setError(null);
    try {
        // ✅ اصلاح شد: استفاده از assessmentService
        const response = await assessmentService.getResults(id);
        if (response.success) {
            return response.data.assessment as AssessmentResult;
        } else {
            throw new Error(response.message || 'Failed to fetch results');
        }
    } catch (err) {
        setError(err as Error);
        return null;
    } finally {
        setIsLoading(false);
    }
  }, []);

  return (
    <AssessmentContext.Provider value={{ assessments, currentAssessment, isLoading, error, fetchAssessments, startAssessment, getResults }}>
      {children}
    </AssessmentContext.Provider>
  );
};

export const useAssessment = () => {
  const context = useContext(AssessmentContext);
  if (context === undefined) {
    throw new Error('useAssessment must be used within an AssessmentProvider');
  }
  return context;
};
