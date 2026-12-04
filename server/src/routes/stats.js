import { db } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';

const UZ_DAYS = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'];

export function registerStatsRoutes(app) {
  app.get('/api/stats/dashboard', requireAuth(async (req, res) => {
    const userId = req.user.id;
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    // 1. Focus Sessions
    const allSessions = db.find('focus_sessions', s => s.user_id === userId);
    let todayFocusMinutes = 0;

    allSessions.forEach(s => {
      if (s.completed_at && s.completed_at.startsWith(todayStr)) {
        todayFocusMinutes += (s.duration_minutes || 0);
      }
    });

    // 2. Weekly Focus Chart (Last 7 Days)
    const weeklyChart = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = UZ_DAYS[d.getDay()];

      const dayMinutes = allSessions
        .filter(s => s.completed_at && s.completed_at.startsWith(dateStr))
        .reduce((sum, s) => sum + (s.duration_minutes || 0), 0);

      weeklyChart.push({
        date: dateStr,
        day: dayName,
        minutes: dayMinutes,
        hours: +(dayMinutes / 60).toFixed(1)
      });
    }

    // 3. Habits
    const habits = db.find('habits', h => h.user_id === userId);
    const todayLogs = db.find('habit_logs', l => l.user_id === userId && l.date === todayStr && l.completed);
    const completedHabitsToday = todayLogs.length;

    // Calculate maximum active streak
    let maxStreak = 0;
    habits.forEach(h => {
      const logs = db.find('habit_logs', l => l.habit_id === h.id && l.user_id === userId && l.completed);
      const logDates = new Set(logs.map(l => l.date));
      let currentStreak = 0;
      for (let i = 0; i < 30; i++) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const ds = d.toISOString().split('T')[0];
        if (logDates.has(ds)) {
          currentStreak++;
        } else if (i > 0) {
          break;
        }
      }
      if (currentStreak > maxStreak) maxStreak = currentStreak;
    });

    // 4. Goals & Progress
    const goals = db.find('goals', g => g.user_id === userId).slice(0, 3);
    const goalsWithMilestones = goals.map(g => ({
      ...g,
      milestones: db.find('goal_milestones', m => m.goal_id === g.id)
    }));

    // 5. Recent sessions
    const recentSessions = [...allSessions]
      .sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at))
      .slice(0, 4);

    return res.json({
      todayFocusMinutes,
      dailyTargetMinutes: req.user.daily_focus_target || 120,
      completedHabitsToday,
      totalHabits: habits.length,
      currentStreak: maxStreak || 1,
      weeklyChart,
      goals: goalsWithMilestones,
      recentSessions
    });
  }));
}
