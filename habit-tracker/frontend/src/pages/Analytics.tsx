import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { TrendingUp, Calendar, Award, Target } from 'lucide-react';
import { format, subDays } from 'date-fns';
import { Layout } from '../components/layout/Layout';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { StatsCard } from '../components/stats/StatsCard';
import { CalendarHeatmap } from '../components/stats/CalendarHeatmap';
import { ChartSkeleton, StatsCardSkeleton } from '../components/ui/Skeleton';
import { useHabitStore } from '../stores/habitStore';
import { useStatsStore } from '../stores/statsStore';

const COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

export function Analytics() {
  const { habits, fetchHabits } = useHabitStore();
  const { overview, monthlyHeatmap, fetchOverview, fetchMonthlyHeatmap } = useStatsStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([
        fetchHabits(),
        fetchOverview(),
        fetchMonthlyHeatmap(),
      ]);
      setIsLoading(false);
    };
    loadData();
  }, [fetchHabits, fetchOverview, fetchMonthlyHeatmap]);

  const activeHabits = habits.filter((h) => !h.isArchived);

  // Weekly trend data
  const weeklyData = overview?.weeklyTrend.map((day) => ({
    date: format(new Date(day.date), 'EEE'),
    completed: day.completed,
    total: day.total,
    rate: day.total > 0 ? Math.round((day.completed / day.total) * 100) : 0,
  })) || [];

  // Habit completion rates for pie chart
  const habitCompletionData = activeHabits
    .slice(0, 6)
    .map((habit) => ({
      name: habit.name,
      value: habit.streak.current,
      color: habit.color,
    }))
    .filter((h) => h.value > 0);

  // Streaks ranking
  const streakRanking = [...activeHabits]
    .sort((a, b) => b.streak.current - a.streak.current)
    .slice(0, 5);

  // Heatmap data
  const heatmapData = monthlyHeatmap || [];

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Analytics</h1>
        <p className="text-text-secondary mt-1">
          Track your progress and insights
        </p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {isLoading ? (
          <>
            <StatsCardSkeleton />
            <StatsCardSkeleton />
            <StatsCardSkeleton />
            <StatsCardSkeleton />
          </>
        ) : (
          <>
            <StatsCard
              title="Total Habits"
              value={activeHabits.length}
              icon={<Target className="w-5 h-5" />}
              iconColor="#6366F1"
              delay={0}
            />
            <StatsCard
              title="Completion Rate"
              value={`${Math.round((overview?.overallCompletionRate || 0) * 100)}%`}
              icon={<TrendingUp className="w-5 h-5" />}
              iconColor="#10B981"
              delay={0.1}
            />
            <StatsCard
              title="Best Streak"
              value={overview?.currentBestStreak || 0}
              icon={<Award className="w-5 h-5" />}
              iconColor="#F59E0B"
              delay={0.2}
            />
            <StatsCard
              title="Total Completions"
              value={overview?.totalCompletions || 0}
              icon={<Calendar className="w-5 h-5" />}
              iconColor="#8B5CF6"
              delay={0.3}
            />
          </>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {/* Weekly Trend Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Completion Rate</CardTitle>
          </CardHeader>
          {isLoading ? (
            <div className="h-64">
              <ChartSkeleton />
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis
                    dataKey="date"
                    stroke="#64748B"
                    fontSize={12}
                  />
                  <YAxis
                    stroke="#64748B"
                    fontSize={12}
                    tickFormatter={(value) => `${value}%`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1E293B',
                      border: '1px solid #475569',
                      borderRadius: '8px',
                    }}
                    labelStyle={{ color: '#F8FAFC' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="rate"
                    stroke="#6366F1"
                    strokeWidth={2}
                    dot={{ fill: '#6366F1', strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: '#6366F1' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        {/* Daily Completions Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Completions</CardTitle>
          </CardHeader>
          {isLoading ? (
            <div className="h-64">
              <ChartSkeleton />
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis
                    dataKey="date"
                    stroke="#64748B"
                    fontSize={12}
                  />
                  <YAxis stroke="#64748B" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1E293B',
                      border: '1px solid #475569',
                      borderRadius: '8px',
                    }}
                    labelStyle={{ color: '#F8FAFC' }}
                  />
                  <Bar
                    dataKey="completed"
                    fill="#10B981"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="total"
                    fill="#334155"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {/* Streak Leaderboard */}
        <Card>
          <CardHeader>
            <CardTitle>Streak Leaderboard</CardTitle>
          </CardHeader>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-surface-elevated animate-pulse" />
                  <div className="flex-1 h-4 bg-surface-elevated rounded animate-pulse" />
                  <div className="w-12 h-4 bg-surface-elevated rounded animate-pulse" />
                </div>
              ))}
            </div>
          ) : streakRanking.length === 0 ? (
            <p className="text-text-muted text-center py-4">No streaks yet</p>
          ) : (
            <div className="space-y-3">
              {streakRanking.map((habit, index) => (
                <motion.div
                  key={habit.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{
                      backgroundColor:
                        index === 0
                          ? '#F59E0B'
                          : index === 1
                          ? '#94A3B8'
                          : index === 2
                          ? '#CD7F32'
                          : '#475569',
                      color: index < 3 ? '#0F172A' : '#F8FAFC',
                    }}
                  >
                    {index + 1}
                  </div>
                  <span className="flex-1 text-text-primary truncate">
                    {habit.name}
                  </span>
                  <span className="text-sm font-medium text-primary">
                    {habit.streak.current} days
                  </span>
                </motion.div>
              ))}
            </div>
          )}
        </Card>

        {/* Habit Distribution */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Habit Streaks Distribution</CardTitle>
          </CardHeader>
          {isLoading ? (
            <div className="h-48 flex items-center justify-center">
              <div className="w-32 h-32 rounded-full bg-surface-elevated animate-pulse" />
            </div>
          ) : habitCompletionData.length === 0 ? (
            <p className="text-text-muted text-center py-12">
              Complete habits to see distribution
            </p>
          ) : (
            <div className="h-48 flex items-center">
              <ResponsiveContainer width="50%" height="100%">
                <PieChart>
                  <Pie
                    data={habitCompletionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {habitCompletionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1E293B',
                      border: '1px solid #475569',
                      borderRadius: '8px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {habitCompletionData.map((habit, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: habit.color }}
                    />
                    <span className="text-text-secondary truncate">
                      {habit.name}
                    </span>
                    <span className="text-text-primary font-medium ml-auto">
                      {habit.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Calendar Heatmap */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Heatmap</CardTitle>
        </CardHeader>
        {isLoading ? (
          <ChartSkeleton />
        ) : (
          <CalendarHeatmap data={heatmapData} weeks={12} />
        )}
      </Card>
    </Layout>
  );
}
