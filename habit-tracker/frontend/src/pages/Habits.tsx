import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Archive, Filter } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { HabitCard } from '../components/habits/HabitCard';
import { HabitForm } from '../components/habits/HabitForm';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Card } from '../components/ui/Card';
import { HabitCardSkeleton } from '../components/ui/Skeleton';
import { useHabitStore } from '../stores/habitStore';
import { cn } from '../utils/cn';
import type { Habit, CreateHabitInput } from '../types';

type FilterType = 'active' | 'archived' | 'all';

export function Habits() {
  const {
    habits,
    isLoading,
    fetchHabits,
    createHabit,
    updateHabit,
    deleteHabit,
    archiveHabit,
    toggleComplete,
  } = useHabitStore();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [filter, setFilter] = useState<FilterType>('active');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchHabits(true); // Include archived
  }, [fetchHabits]);

  const handleCreateHabit = async (data: CreateHabitInput) => {
    setIsSubmitting(true);
    const result = await createHabit(data);
    setIsSubmitting(false);
    if (result) {
      setShowCreateModal(false);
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
  };

  const handleDelete = async (habit: Habit) => {
    if (window.confirm(`Are you sure you want to delete "${habit.name}"? This action cannot be undone.`)) {
      await deleteHabit(habit.id);
    }
  };

  const handleArchive = async (habit: Habit) => {
    await archiveHabit(habit.id, !habit.isArchived);
  };

  const filteredHabits = habits.filter((habit) => {
    switch (filter) {
      case 'active':
        return !habit.isArchived;
      case 'archived':
        return habit.isArchived;
      default:
        return true;
    }
  });

  const activeCount = habits.filter((h) => !h.isArchived).length;
  const archivedCount = habits.filter((h) => h.isArchived).length;

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Habits</h1>
          <p className="text-text-secondary mt-1">
            Manage your habits and track your progress
          </p>
        </div>
        <Button
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => setShowCreateModal(true)}
        >
          New Habit
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setFilter('active')}
          className={cn(
            'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
            filter === 'active'
              ? 'bg-primary text-white'
              : 'bg-surface text-text-secondary hover:text-text-primary'
          )}
        >
          Active ({activeCount})
        </button>
        <button
          onClick={() => setFilter('archived')}
          className={cn(
            'px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2',
            filter === 'archived'
              ? 'bg-primary text-white'
              : 'bg-surface text-text-secondary hover:text-text-primary'
          )}
        >
          <Archive className="w-4 h-4" />
          Archived ({archivedCount})
        </button>
        <button
          onClick={() => setFilter('all')}
          className={cn(
            'px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2',
            filter === 'all'
              ? 'bg-primary text-white'
              : 'bg-surface text-text-secondary hover:text-text-primary'
          )}
        >
          <Filter className="w-4 h-4" />
          All ({habits.length})
        </button>
      </div>

      {/* Habits List */}
      <Card padding="none">
        <div className="p-4 space-y-3">
          {isLoading ? (
            <>
              <HabitCardSkeleton />
              <HabitCardSkeleton />
              <HabitCardSkeleton />
            </>
          ) : filteredHabits.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-surface-elevated flex items-center justify-center">
                {filter === 'archived' ? (
                  <Archive className="w-8 h-8 text-text-muted" />
                ) : (
                  <Filter className="w-8 h-8 text-text-muted" />
                )}
              </div>
              <h3 className="text-lg font-medium text-text-primary mb-2">
                {filter === 'archived'
                  ? 'No archived habits'
                  : filter === 'active'
                  ? 'No active habits'
                  : 'No habits yet'}
              </h3>
              <p className="text-text-secondary mb-4">
                {filter === 'archived'
                  ? 'Archived habits will appear here.'
                  : 'Create a new habit to get started.'}
              </p>
              {filter !== 'archived' && (
                <Button
                  onClick={() => setShowCreateModal(true)}
                  leftIcon={<Plus className="w-4 h-4" />}
                >
                  Create Habit
                </Button>
              )}
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {filteredHabits.map((habit) => (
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
