import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Target, Flame, TrendingUp, CheckCircle2 } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { HabitCard } from '../components/habits/HabitCard';
import { HabitForm } from '../components/habits/HabitForm';
import { StatsCard } from '../components/stats/StatsCard';
import { WeeklyOverview } from '../components/stats/WeeklyOverview';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { HabitCardSkeleton, StatsCardSkeleton } from '../components/ui/Skeleton';
import { useHabitStore } from '../stores/habitStore';
import { useStatsStore } from '../stores/statsStore';
import type { Habit, CreateHabitInput } from '../types';

export function Dashboard() {
  const { habits, isLoading: habitsLoading, fetchHabits, createHabit, toggleComplete, deleteHabit, archiveHabit, updateHabit } = useHabitStore();
  const { overview, weeklyStats, fetchOverview, fetchWeeklyStats } = useStatsStore();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchHabits();
    fetchOverview();
    fetchWeeklyStats();
  }, [fetchHabits, fetchOverview, fetchWeeklyStats]);

  const handleCreateHabit = async (data: CreateHabitInput) => {
    setIsSubmitting(true);
    const result = await createHabit(data);
    setIsSubmitting(false);
    if (result) {
      setShowCreateModal(false);
      fetchOverview();
    }
  };

  const handleUpdateHabit = async (data: CreateHabitInput) => {
    if (!editingHabit) return;
    setIsSubmitting(true);
    const success = await updateHabit(editingHabit.id, data);
    setIsSubmitting(false);
    if (success) {
      setEditingHabit(null);
    }
  };

  const handleToggle = async (habit: Habit) => {
    await toggleComplete(habit.id, !habit.completedToday);
    fetchOverview();
    fetchWeeklyStats();
  };

  const handleDelete = async (habit: Habit) => {
    if (window.confirm(`Are you sure you want to delete "${habit.name}"?`)) {
      await deleteHabit(habit.id);
      fetchOverview();
    }
  };

  const handleArchive = async (habit: Habit) => {
    await archiveHabit(habit.id, !habit.isArchived);
    fetchOverview();
  };

  const activeHabits = habits.filter((h) => !h.isArchived);
  const completedCount = activeHabits.filter((h) => h.completedToday).length;
  const completionRate = activeHabits.length > 0 ? Math.round((completedCount / activeHabits.length) * 100) : 0;

  const weeklyData = weeklyStats?.map((day) => ({
    date: day.date,
    completed: day.completedCount,
    total: day.totalCount,
  }));

  return (
    <Layout>
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {habitsLoading ? (
          <>
            <StatsCardSkeleton />
            <StatsCardSkeleton />
            <StatsCardSkeleton />
            <StatsCardSkeleton />
          </>
        ) : (
          <>
            <StatsCard
              title="Today's Progress"
              value={`${completedCount}/${activeHabits.length}`}
              icon={<Target className="w-5 h-5" />}
              iconColor="#6366F1"
              delay={0}
            />
            <StatsCard
              title="Current Best Streak"
              value={overview?.currentBestStreak || 0}
              icon={<Flame className="w-5 h-5" />}
              iconColor="#F59E0B"
              delay={0.1}
            />
            <StatsCard
              title="Completion Rate"
              value={`${Math.round((overview?.overallCompletionRate || 0) * 100)}%`}
              icon={<TrendingUp className="w-5 h-5" />}
              iconColor="#10B981"
              trend={overview?.overallCompletionRate && overview.overallCompletionRate >= 0.7 ? 'up' : 'neutral'}
              delay={0.2}
            />
            <StatsCard
              title="Total Completions"
              value={overview?.totalCompletions || 0}
              icon={<CheckCircle2 className="w-5 h-5" />}
              iconColor="#8B5CF6"
              delay={0.3}
            />
          </>
        )}
      </div>

      {/* Weekly Overview */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Weekly Overview</CardTitle>
        </CardHeader>
        <WeeklyOverview data={weeklyData} />
      </Card>

      {/* Today's Habits */}
      <Card padding="none">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold text-text-primary">Today's Habits</h2>
          <Button
            size="sm"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => setShowCreateModal(true)}
          >
            Add Habit
          </Button>
        </div>

        <div className="p-4 space-y-3">
          {habitsLoading ? (
            <>
              <HabitCardSkeleton />
              <HabitCardSkeleton />
              <HabitCardSkeleton />
            </>
          ) : activeHabits.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-surface-elevated flex items-center justify-center">
                <Target className="w-8 h-8 text-text-muted" />
              </div>
              <h3 className="text-lg font-medium text-text-primary mb-2">
                No habits yet
              </h3>
              <p className="text-text-secondary mb-4">
                Start building positive habits by creating your first one.
              </p>
              <Button onClick={() => setShowCreateModal(true)} leftIcon={<Plus className="w-4 h-4" />}>
                Create Your First Habit
              </Button>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {activeHabits.map((habit) => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  onToggle={() => handleToggle(habit)}
                  onEdit={() => setEditingHabit(habit)}
                  onDelete={() => handleDelete(habit)}
                  onArchive={() => handleArchive(habit)}
                />
              ))}
            </AnimatePresence>
          )}
        </div>

        {activeHabits.length > 0 && completedCount === activeHabits.length && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-success/10 border-t border-success/20"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="font-medium text-success">All habits completed!</p>
                <p className="text-sm text-success/80">
                  Great job! You've completed all your habits for today.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </Card>

      {/* Create Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Habit"
        size="lg"
      >
        <HabitForm
          onSubmit={handleCreateHabit}
          onCancel={() => setShowCreateModal(false)}
          isLoading={isSubmitting}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editingHabit}
        onClose={() => setEditingHabit(null)}
        title="Edit Habit"
        size="lg"
      >
        {editingHabit && (
          <HabitForm
            habit={editingHabit}
            onSubmit={handleUpdateHabit}
            onCancel={() => setEditingHabit(null)}
            isLoading={isSubmitting}
          />
        )}
      </Modal>
    </Layout>
  );
}
