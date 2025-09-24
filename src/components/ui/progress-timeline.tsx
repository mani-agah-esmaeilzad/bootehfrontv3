// src/components/ui/progress-timeline.tsx

import React from 'react';
import { CheckCircle, Circle, Lock } from 'lucide-react';
import { Button } from './button';
import { cn } from '@/lib/utils';

type Status = 'completed' | 'current' | 'locked';

interface TimelineItemProps {
  id: string;
  title: string;
  description: string;
  status: Status;
  isLast: boolean;
  onAction: () => void;
}

const statusIcons: Record<Status, React.ElementType> = {
  completed: CheckCircle,
  current: Circle,
  locked: Lock,
};

const statusColors: Record<Status, string> = {
  completed: 'text-green-500',
  current: 'text-primary animate-pulse',
  locked: 'text-muted-foreground',
};

const TimelineItem = ({ title, description, status, isLast, onAction }: TimelineItemProps) => {
  const Icon = statusIcons[status];
  const isClickable = status === 'current' || status === 'completed';

  return (
    // ✅ استفاده از gap برای فاصله ریسپانسیو
    <div className="flex gap-4 sm:gap-6">
      <div className="flex flex-col items-center">
        <div>
          <div className={cn("flex items-center justify-center w-10 h-10 rounded-full ring-4 ring-background", statusColors[status])}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
        {!isLast && <div className="w-px h-full bg-border" />}
      </div>
      <div className={cn("pb-8 flex-1", isLast ? "" : "border-b border-dashed")}>
        <h3 className="font-semibold mb-1 text-base sm:text-lg">{title}</h3>
        <p className="text-sm text-muted-foreground mb-3">{description}</p>
        {isClickable && (
          <Button
            onClick={onAction}
            size="sm"
            variant={status === 'completed' ? 'secondary' : 'default'}
          >
            {status === 'completed' ? 'مشاهده نتایج' : 'شروع ارزیابی'}
          </Button>
        )}
      </div>
    </div>
  );
};

interface ProgressTimelineProps {
  items?: Omit<TimelineItemProps, 'isLast'>[];
}

export const ProgressTimeline = ({ items }: ProgressTimelineProps) => {
  if (!Array.isArray(items) || items.length === 0) {
    return (
      <div className="text-center py-10 text-muted-foreground">
        موردی برای نمایش وجود ندارد.
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {items.map((item, index) => (
        <TimelineItem key={item.id || index} {...item} isLast={index === items.length - 1} />
      ))}
    </div>
  );
};
