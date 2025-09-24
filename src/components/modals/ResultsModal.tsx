// src/components/modals/ResultsModal.tsx

import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Award, LoaderCircle, AlertTriangle } from "lucide-react";
import { assessmentService } from "@/services/apiService"; // ✅ CORRECTED: Named import
import { toast } from "sonner";
import ReactMarkdown from 'react-markdown';

interface ResultsModalProps {
  isOpen: boolean;
  onClose: () => void;
  assessmentId: number | null;
}

export const ResultsModal = ({ isOpen, onClose, assessmentId }: ResultsModalProps) => {
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchResults = async () => {
      if (isOpen && assessmentId) {
        setIsLoading(true);
        setError(null);
        try {
          // ✅ CORRECTED: Using the new service structure
          const response = await assessmentService.getResults(assessmentId);
          if (response.success) {
            setAnalysisResult(response.data.assessment.description);
          } else {
            throw new Error(response.message || "نتیجه‌ای یافت نشد");
          }
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : "خطا در دریافت نتایج";
          setError(errorMessage);
          toast.error(errorMessage);
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchResults();
  }, [isOpen, assessmentId]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Award className="w-6 h-6 text-yellow-500" />
            تحلیل نهایی ارزیابی
          </DialogTitle>
          <DialogDescription>
            این تحلیل توسط هوش مصنوعی بر اساس پاسخ‌های شما در طول سناریو ایجاد شده است.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 min-h-[200px] flex items-center justify-center">
          {isLoading && <LoaderCircle className="w-10 h-10 animate-spin text-primary" />}
          {error && (
            <div className="text-center text-destructive">
                <AlertTriangle className="w-10 h-10 mx-auto mb-2" />
                <p>{error}</p>
            </div>
          )}
          {analysisResult && (
            <div className="prose prose-sm dark:prose-invert max-w-none text-right w-full">
              <ReactMarkdown>{analysisResult}</ReactMarkdown>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button onClick={onClose}>بستن</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
