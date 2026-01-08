import { motion } from 'framer-motion';
import { format, subDays, isSameDay } from 'date-fns';
import { cn } from '../../utils/cn';

interface WeeklyDay {
  date: string;
  completed: number;
  total: number;
}

interface WeeklyOverviewProps {
  data?: WeeklyDay[];
}

export function WeeklyOverview({ data }: WeeklyOverviewProps) {
  const today = new Date();

  const days = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(today, 6 - i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const dayData = data?.find((d) => d.date === dateStr);

    return {
      date: dateStr,
      dayName: format(date, 'EEE'),
      dayNumber: format(date, 'd'),
      isToday: isSameDay(date, today),
      completed: dayData?.completed || 0,
      total: dayData?.total || 0,
      percentage: dayData && dayData.total > 0 ? (dayData.completed / dayData.total) * 100 : 0,
    };
  });

  return (
    <div className="flex gap-2">
      {days.map((day, index) => (
        <motion.div
          key={day.date}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className={cn(
            'flex-1 flex flex-col items-center p-3 rounded-xl transition-colors',
            day.isToday
              ? 'bg-primary/10 border border-primary/30'
              : 'bg-surface-elevated'
          )}
        >
          <span className="text-xs text-text-muted mb-1">{day.dayName}</span>
          <span
            className={cn(
              'text-lg font-semibold mb-2',
              day.isToday ? 'text-primary' : 'text-text-primary'
            )}
          >
            {day.dayNumber}
          </span>

          {/* Progress indicator */}
          <div className="relative w-8 h-8">
            <svg className="w-8 h-8 transform -rotate-90" viewBox="0 0 32 32">
              <circle
                cx="16"
                cy="16"
                r="12"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                className="text-surface"
              />
              <motion.circle
                cx="16"
                cy="16"
                r="12"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                className={day.percentage === 100 ? 'text-success' : 'text-primary'}
                strokeDasharray={`${(day.percentage / 100) * 75.4} 75.4`}
                initial={{ strokeDasharray: '0 75.4' }}
                animate={{ strokeDasharray: `${(day.percentage / 100) * 75.4} 75.4` }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-xs font-medium text-text-secondary">
              {day.completed}
            </span>
          </div>

          {day.total > 0 && (
            <span className="text-xs text-text-muted mt-1">
              /{day.total}
            </span>
          )}
        </motion.div>
      ))}
    </div>
  );
}
