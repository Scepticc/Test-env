import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';
import { cn } from '../../utils/cn';

interface StreakCounterProps {
  count: number;
  isAtRisk?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function StreakCounter({ count, isAtRisk = false, size = 'md' }: StreakCounterProps) {
  const sizes = {
    sm: {
      container: 'px-2 py-0.5 gap-1',
      icon: 'w-3 h-3',
      text: 'text-xs',
    },
    md: {
      container: 'px-2.5 py-1 gap-1.5',
      icon: 'w-4 h-4',
      text: 'text-sm',
    },
    lg: {
      container: 'px-3 py-1.5 gap-2',
      icon: 'w-5 h-5',
      text: 'text-base',
    },
  };

  const getMilestoneColor = () => {
    if (count >= 100) return 'from-yellow-500 to-orange-500';
    if (count >= 30) return 'from-orange-500 to-red-500';
    if (count >= 7) return 'from-red-500 to-pink-500';
    return 'from-orange-400 to-orange-600';
  };

  const hasGlow = count >= 7;

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={cn(
        'inline-flex items-center rounded-full font-medium',
        sizes[size].container,
        isAtRisk
          ? 'bg-warning/20 text-warning'
          : count > 0
          ? 'bg-gradient-to-r text-white'
          : 'bg-surface-elevated text-text-muted',
        count > 0 && !isAtRisk && getMilestoneColor(),
        hasGlow && !isAtRisk && 'shadow-glow-warning'
      )}
    >
      <motion.div
        animate={
          count > 0 && !isAtRisk
            ? {
                scale: [1, 1.1, 1],
                rotate: [-5, 5, -5],
              }
            : {}
        }
        transition={{
          repeat: Infinity,
          duration: 2,
          ease: 'easeInOut',
        }}
      >
        <Flame className={sizes[size].icon} />
      </motion.div>
      <motion.span
        key={count}
        initial={{ scale: 1.2 }}
        animate={{ scale: 1 }}
        className={sizes[size].text}
      >
        {count}
      </motion.span>
    </motion.div>
  );
}
