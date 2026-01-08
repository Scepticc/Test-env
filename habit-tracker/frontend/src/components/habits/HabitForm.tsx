import { useState, useEffect } from 'react';
import {
  Check,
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
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { cn } from '../../utils/cn';
import type { Habit, CreateHabitInput, Frequency } from '../../types';

const icons = [
  { name: 'check', Icon: Check },
  { name: 'target', Icon: Target },
  { name: 'brain', Icon: Brain },
  { name: 'dumbbell', Icon: Dumbbell },
  { name: 'book', Icon: Book },
  { name: 'coffee', Icon: Coffee },
  { name: 'heart', Icon: Heart },
  { name: 'music', Icon: Music },
  { name: 'palette', Icon: Palette },
  { name: 'code', Icon: Code },
  { name: 'zap', Icon: Zap },
  { name: 'sun', Icon: Sun },
  { name: 'moon', Icon: Moon },
  { name: 'star', Icon: Star },
];

const colors = [
  '#6366F1', // Indigo
  '#8B5CF6', // Violet
  '#EC4899', // Pink
  '#EF4444', // Red
  '#F97316', // Orange
  '#F59E0B', // Amber
  '#84CC16', // Lime
  '#10B981', // Emerald
  '#14B8A6', // Teal
  '#06B6D4', // Cyan
  '#3B82F6', // Blue
  '#6B7280', // Gray
];

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface HabitFormProps {
  habit?: Habit;
  onSubmit: (data: CreateHabitInput) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function HabitForm({ habit, onSubmit, onCancel, isLoading = false }: HabitFormProps) {
  const [name, setName] = useState(habit?.name || '');
  const [description, setDescription] = useState(habit?.description || '');
  const [icon, setIcon] = useState(habit?.icon || 'check');
  const [color, setColor] = useState(habit?.color || '#6366F1');
  const [frequencyType, setFrequencyType] = useState<Frequency['type']>(
    habit?.frequency.type || 'daily'
  );
  const [selectedDays, setSelectedDays] = useState<number[]>(
    habit?.frequency.days || [1, 2, 3, 4, 5]
  );
  const [timesPerWeek, setTimesPerWeek] = useState(
    habit?.frequency.timesPerWeek || 3
  );
  const [targetCount, setTargetCount] = useState(habit?.targetCount || 1);
  const [reminderTime, setReminderTime] = useState(habit?.reminderTime || '');

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: Record<string, string> = {};
    if (!name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (name.length > 100) {
      newErrors.name = 'Name must be 100 characters or less';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const frequency: Frequency = { type: frequencyType };
    if (frequencyType === 'custom') {
      frequency.days = selectedDays;
    } else if (frequencyType === 'weekly') {
      frequency.timesPerWeek = timesPerWeek;
    }

    onSubmit({
      name: name.trim(),
      description: description.trim() || undefined,
      icon,
      color,
      frequency,
      targetCount,
      reminderTime: reminderTime || undefined,
    });
  };

  const toggleDay = (day: number) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-6">
      <Input
        label="Habit Name"
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
        }}
        placeholder="e.g., Morning Meditation"
        error={errors.name}
        maxLength={100}
      />

      <Input
        label="Description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="e.g., 10 minutes of mindfulness"
      />

      {/* Icon picker */}
      <div>
        <label className="block text-sm font-medium text-text-primary mb-2">
          Icon
        </label>
        <div className="flex flex-wrap gap-2">
          {icons.map(({ name: iconName, Icon }) => (
            <button
              key={iconName}
              type="button"
              onClick={() => setIcon(iconName)}
              className={cn(
                'w-10 h-10 rounded-lg flex items-center justify-center transition-all',
                icon === iconName
                  ? 'bg-primary text-white'
                  : 'bg-surface-elevated text-text-secondary hover:text-text-primary'
              )}
            >
              <Icon className="w-5 h-5" />
            </button>
          ))}
        </div>
      </div>

      {/* Color picker */}
      <div>
        <label className="block text-sm font-medium text-text-primary mb-2">
          Color
        </label>
        <div className="flex flex-wrap gap-2">
          {colors.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className={cn(
                'w-8 h-8 rounded-full transition-transform',
                color === c && 'ring-2 ring-white ring-offset-2 ring-offset-surface scale-110'
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      {/* Frequency */}
      <div>
        <label className="block text-sm font-medium text-text-primary mb-2">
          Frequency
        </label>
        <div className="flex gap-2 mb-3">
          {(['daily', 'weekly', 'custom'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFrequencyType(type)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                frequencyType === type
                  ? 'bg-primary text-white'
                  : 'bg-surface-elevated text-text-secondary hover:text-text-primary'
              )}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>

        {frequencyType === 'custom' && (
          <div className="flex gap-2">
            {dayNames.map((day, index) => (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(index)}
                className={cn(
                  'w-10 h-10 rounded-lg text-sm font-medium transition-all',
                  selectedDays.includes(index)
                    ? 'bg-primary text-white'
                    : 'bg-surface-elevated text-text-secondary hover:text-text-primary'
                )}
              >
                {day}
              </button>
            ))}
          </div>
        )}

        {frequencyType === 'weekly' && (
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={1}
              max={7}
              value={timesPerWeek}
              onChange={(e) => setTimesPerWeek(parseInt(e.target.value) || 1)}
              className="w-20"
            />
            <span className="text-text-secondary">times per week</span>
          </div>
        )}
      </div>

      {/* Target count */}
      <div>
        <label className="block text-sm font-medium text-text-primary mb-2">
          Target per day
        </label>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={1}
            max={100}
            value={targetCount}
            onChange={(e) => setTargetCount(parseInt(e.target.value) || 1)}
            className="w-20"
          />
          <span className="text-text-secondary">
            {targetCount === 1 ? 'time' : 'times'}
          </span>
        </div>
      </div>

      {/* Reminder time */}
      <Input
        label="Reminder Time (optional)"
        type="time"
        value={reminderTime}
        onChange={(e) => setReminderTime(e.target.value)}
      />

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t border-border">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isLoading}>
          {habit ? 'Save Changes' : 'Create Habit'}
        </Button>
      </div>
    </form>
  );
}
