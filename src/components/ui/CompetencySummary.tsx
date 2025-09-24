// src/components/ui/CompetencySummary.tsx

import React from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Progress } from '@/components/ui/progress';
import { Badge } from './badge';
import { Assessment } from '@/contexts/assessment-context';

interface CompetencySummaryProps {
    completedAssessments: Assessment[];
}

export const CompetencySummary: React.FC<CompetencySummaryProps> = ({ completedAssessments }) => {
    if (!Array.isArray(completedAssessments) || completedAssessments.length === 0) {
        return (
            <div className="text-center py-8 text-muted-foreground">
                <p>هنوز هیچ ارزیابی تکمیل نکرده‌اید.</p>
                <p className="text-sm">پس از تکمیل اولین ارزیابی، خلاصه شایستگی‌های شما در اینجا نمایش داده می‌شود.</p>
            </div>
        );
    }

    return (
        <Accordion type="single" collapsible className="w-full">
            {completedAssessments.map((assessment) => (
                <AccordionItem value={`item-${assessment.id}`} key={assessment.id}>
                    <AccordionTrigger className="font-semibold text-base sm:text-lg hover:no-underline">
                        <div className="flex items-center justify-between w-full pr-2 sm:pr-4">
                            <span className="text-right">{assessment.title}</span>
                            <Badge variant="secondary" className="text-xs sm:text-sm">
                                امتیاز: {assessment.score} / {assessment.max_score}
                            </Badge>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent>
                        <div className="space-y-4 p-2">
                            {assessment.competencies?.map((comp, index) => (
                                <div key={index}>
                                    <div className="flex justify-between mb-1">
                                        <span className="text-sm font-medium text-foreground">{comp.factor}</span>
                                        <span className="text-sm text-muted-foreground">{comp.score} / 4</span>
                                    </div>
                                    <Progress value={(comp.score / 4) * 100} className="h-2" />
                                </div>
                            ))}
                        </div>
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
    );
};
