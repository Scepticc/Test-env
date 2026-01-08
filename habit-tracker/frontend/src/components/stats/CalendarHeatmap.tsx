import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { format, startOfWeek, addDays, getDay, subWeeks, isSameDay } from 'date-fns';
import { cn } from '../../utils/cn';

interface HeatmapData {
  date: string;
  value: number;
  completed?: number;
  total?: number;
}

interface CalendarHeatmapProps {
  data: HeatmapData[];
  startDate?: Date;
  endDate?: Date;
  weeks?: number;
}

export function CalendarHeatmap({
  data,
  endDate = new Date(),
  weeks = 12,
}: CalendarHeatmapProps) {
  const [tooltip, setTooltip] = useState<{ x: number; y: number; data: HeatmapData } | null>(null);

  const startDate = subWeeks(endDate, weeks - 1);

  const dataMap = useMemo(() => {
    const map = new Map<string, HeatmapData>();
    data.forEach((d) => map.set(d.date, d));
    return map;
  }, [data]);

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const { weeks: weeksData, monthLabels } = useMemo(() => {
    const weeksData: (HeatmapData | null)[][] = [];
    const monthLabels: { label: string; weekIndex: number }[] = [];
    let currentDate = startOfWeek(startDate);
    let lastMonth = -1;

    for (let w = 0; w < weeks; w++) {
      const week: (HeatmapData | null)[] = [];

      for (let d = 0; d < 7; d++) {
        const dateStr = format(currentDate, 'yyyy-MM-dd');
        const dayData = dataMap.get(dateStr);

        if (currentDate >= startDate && currentDate <= endDate) {
          week.push(dayData || { date: dateStr, value: 0 });

          const month = currentDate.getMonth();
          if (month !== lastMonth) {
            monthLabels.push({ label: format(currentDate, 'MMM'), weekIndex: w });
            lastMonth = month;
          }
        } else {
          week.push(null);
        }

        currentDate = addDays(currentDate, 1);
      }

      weeksData.push(week);
    }

    return { weeks: weeksData, monthLabels };
  }, [data, startDate, endDate, weeks, dataMap]);

  const getColor = (value: number): string => {
    if (value === 0) return '#1E293B';
    if (value < 0.25) return '#064E3B';
    if (value < 0.5) return '#047857';
    if (value < 0.75) return '#059669';
    return '#10B981';
  };

  return (
    <div className="relative">
      {/* Month labels */}
      <div className="flex mb-2 pl-8">
        {monthLabels.map((label, i) => (
          <div
            key={`${label.label}-${i}`}
            className="text-xs text-text-muted"
            style={{ marginLeft: i === 0 ? 0 : `${(label.weekIndex - (monthLabels[i - 1]?.weekIndex || 0)) * 14 - 24}px` }}
          >
            {label.label}
          </div>
        ))}
      </div>

      <div className="flex">
        {/* Day labels */}
        <div className="flex flex-col gap-0.5 mr-2">
          {weekDays.map((day, i) => (
            <div
              key={day}
              className="text-xs text-text-muted h-3 flex items-center"
              style={{ visibility: i % 2 === 1 ? 'visible' : 'hidden' }}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Grid */}
        <div className="flex gap-0.5">
          {weeksData.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-0.5">
              {week.map((day, dayIndex) => (
                <motion.div
                  key={`${weekIndex}-${dayIndex}`}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: weekIndex * 0.02 + dayIndex * 0.01 }}
                  className={cn(
                    'w-3 h-3 rounded-sm transition-colors cursor-pointer',
                    day === null && 'invisible'
                  )}
                  style={{ backgroundColor: day ? getColor(day.value) : undefined }}
                  onMouseEnter={(e) => {
                    if (day) {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setTooltip({ x: rect.left, y: rect.top, data: day });
                    }
                  }}
                  onMouseLeave={() => setTooltip(null)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end gap-2 mt-3">
        <span className="text-xs text-text-muted">Less</span>
        {[0, 0.25, 0.5, 0.75, 1].map((value) => (
          <div
            key={value}
            className="w-3 h-3 rounded-sm"
            style={{ backgroundColor: getColor(value) }}
          />
        ))}
        <span className="text-xs text-text-muted">More</span>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed z-50 bg-surface-elevated border border-border rounded-lg px-3 py-2 shadow-lg pointer-events-none"
          style={{
            left: tooltip.x,
            top: tooltip.y - 60,
          }}
        >
          <div className="text-sm text-text-primary font-medium">
            {format(new Date(tooltip.data.date), 'MMM d, yyyy')}
          </div>
          {tooltip.data.completed !== undefined && (
            <div className="text-xs text-text-secondary">
              {tooltip.data.completed} / {tooltip.data.total} completed
            </div>
          )}
          <div className="text-xs text-text-muted">
            {Math.round(tooltip.data.value * 100)}% completion
          </div>
        </motion.div>
      )}
    </div>
  );
}
