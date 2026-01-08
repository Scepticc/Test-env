import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  MoreHorizontal,
  Edit2,
  Trash2,
  Archive,
  Target,
  Brain,
  Dumbbell,
  Book,
  Coffee,
  Heart,
  Music,
  Palette,
  Code,
  Zap,
  Sun,
  Moon,
  Star,
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { StreakCounter } from './StreakCounter';
import type { Habit } from '../../types';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  check: Check,
  target: Target,
  brain: Brain,
  dumbbell: Dumbbell,
  book: Book,
  coffee: Coffee,
  heart: Heart,
  music: Music,
  palette: Palette,
  code: Code,
  zap: Zap,
  sun: Sun,
  moon: Moon,
  star: Star,
};

interface HabitCardProps {
  habit: Habit;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onArchive: () => void;
}

export function HabitCard({ habit, onToggle, onEdit, onDelete, onArchive }: HabitCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  const Icon = iconMap[habit.icon] || Check;

  const handleToggle = async () => {
    setIsToggling(true);
    await onToggle();
    setIsToggling(false);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={cn(
        'group relative bg-surface rounded-xl border transition-all duration-200',
        habit.completedToday
          ? 'border-success/30 bg-success/5'
          : 'border-border hover:border-text-muted'
      )}
    >
      <div className="flex items-center gap-4 p-4">
        {/* Completion checkbox */}
        <motion.button
          onClick={handleToggle}
          disabled={isToggling}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={cn(
            'relative w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-200',
            habit.completedToday
              ? 'bg-success border-success'
              : 'border-border hover:border-primary',
            isToggling && 'opacity-50'
          )}
          style={{
            borderColor: habit.completedToday ? undefined : habit.color,
          }}
        >
          <AnimatePresence>
            {habit.completedToday && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              >
                <Check className="w-5 h-5 text-white" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Habit info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${habit.color}20` }}
            >
              <Icon className="w-4 h-4" style={{ color: habit.color }} />
            </div>
            <h3
              className={cn(
                'font-medium text-text-primary truncate',
                habit.completedToday && 'text-success'
              )}
            >
              {habit.name}
            </h3>
          </div>
          {habit.description && (
            <p className="text-sm text-text-muted mt-0.5 truncate">
              {habit.description}
            </p>
          )}
        </div>

        {/* Streak */}
        <StreakCounter count={habit.streak.current} size="sm" />

        {/* Menu */}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-elevated opacity-0 group-hover:opacity-100 transition-all"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>

          <AnimatePresence>
            {showMenu && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-10"
                  onClick={() => setShowMenu(false)}
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                  className="absolute right-0 top-full mt-1 w-40 bg-surface-elevated rounded-lg border border-border shadow-lg z-20 overflow-hidden"
                >
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onEdit();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-text-primary hover:bg-surface transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onArchive();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-text-primary hover:bg-surface transition-colors"
                  >
                    <Archive className="w-4 h-4" />
                    {habit.isArchived ? 'Unarchive' : 'Archive'}
                  </button>
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onDelete();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-danger hover:bg-surface transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Progress indicator for multi-count habits */}
      {habit.targetCount > 1 && (
        <div className="px-4 pb-3">
          <div className="flex items-center justify-between text-xs text-text-muted mb-1">
            <span>Progress</span>
            <span>
              {habit.completionCountToday} / {habit.targetCount}
            </span>
          </div>
          <div className="h-1.5 bg-surface-elevated rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{
                width: `${Math.min((habit.completionCountToday / habit.targetCount) * 100, 100)}%`,
              }}
              className="h-full rounded-full"
              style={{ backgroundColor: habit.color }}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}
