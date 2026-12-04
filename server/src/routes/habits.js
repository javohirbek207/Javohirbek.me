import { db } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';

function getLocalDateString(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return d.toISOString().split('T')[0];
}

function calculateStreak(habitId, userId) {
  const logs = db.find('habit_logs', l => l.habit_id === habitId && l.user_id === userId && l.completed);
  const logDates = new Set(logs.map(l => l.date));

  let streak = 0;
  const todayStr = getLocalDateString(0);
  const yesterdayStr = getLocalDateString(1);

  // Check if completed today or yesterday
  let startOffset = 0;
  if (logDates.has(todayStr)) {
    startOffset = 0;
  } else if (logDates.has(yesterdayStr)) {
    startOffset = 1;
  } else {
    return 0; // Streak broken
  }

  for (let i = startOffset; i < 365; i++) {
    const dStr = getLocalDateString(i);
    if (logDates.has(dStr)) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

export function registerHabitRoutes(app) {
  // 1. Get habits list with streaks and today's status
  app.get('/api/habits', requireAuth(async (req, res) => {
    const userId = req.user.id;
    const habits = db.find('habits', h => h.user_id === userId);
    const todayStr = getLocalDateString(0);

    // Last 7 days dates array
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      last7Days.push(getLocalDateString(i));
    }

    const enriched = habits.map(h => {
      const logs = db.find('habit_logs', l => l.habit_id === h.id && l.user_id === userId && l.completed);
      const logDates = new Set(logs.map(l => l.date));
      const completedToday = logDates.has(todayStr);
      const streak = calculateStreak(h.id, userId);

      const history = last7Days.map(date => ({
        date,
        completed: logDates.has(date)
      }));

      return {
        ...h,
        completedToday,
        streak,
        history
      };
    });

    return res.json({ habits: enriched });
  }));

  // 2. Create new habit
  app.post('/api/habits', requireAuth(async (req, res) => {
    const { name, emoji, frequency } = req.body;

    if (!name || !name.trim()) {
      return res.error('Odat nomi kiritilishi shart');
    }

    const habit = db.insert('habits', {
      user_id: req.user.id,
      name: name.trim(),
      emoji: emoji || '✨',
      frequency: frequency || 'har_kuni'
    });

    return res.json({
      message: 'Yangi odat muvaffaqiyatli qo\'shildi!',
      habit: {
        ...habit,
        completedToday: false,
        streak: 0,
        history: []
      }
    }, 201);
  }));

  // 3. Update habit
  app.put('/api/habits/:id', requireAuth(async (req, res, params) => {
    const habit = db.findById('habits', params.id);
    if (!habit || habit.user_id !== req.user.id) {
      return res.error('Odat topilmadi', 404);
    }

    const { name, emoji, frequency } = req.body;
    const updates = {};
    if (name) updates.name = name.trim();
    if (emoji) updates.emoji = emoji;
    if (frequency) updates.frequency = frequency;

    const updated = db.update('habits', habit.id, updates);
    return res.json({ message: 'Odat muvaffaqiyatli yangilandi', habit: updated });
  }));

  // 4. Delete habit
  app.delete('/api/habits/:id', requireAuth(async (req, res, params) => {
    const habit = db.findById('habits', params.id);
    if (!habit || habit.user_id !== req.user.id) {
      return res.error('Odat topilmadi', 404);
    }

    db.deleteWhere('habit_logs', l => l.habit_id === habit.id);
    db.delete('habits', habit.id);

    return res.json({ message: 'Odat o\'chirildi' });
  }));

  // 5. Toggle check-in
  app.post('/api/habits/:id/toggle', requireAuth(async (req, res, params) => {
    const habit = db.findById('habits', params.id);
    if (!habit || habit.user_id !== req.user.id) {
      return res.error('Odat topilmadi', 404);
    }

    const dateStr = req.body?.date || getLocalDateString(0);
    const existingLog = db.findOne('habit_logs', l =>
      l.habit_id === habit.id && l.user_id === req.user.id && l.date === dateStr
    );

    let completed = false;
    if (existingLog) {
      // Toggle or delete
      if (existingLog.completed) {
        db.delete('habit_logs', existingLog.id);
        completed = false;
      } else {
        db.update('habit_logs', existingLog.id, { completed: true });
        completed = true;
      }
    } else {
      db.insert('habit_logs', {
        habit_id: habit.id,
        user_id: req.user.id,
        date: dateStr,
        completed: true
      });
      completed = true;
    }

    const newStreak = calculateStreak(habit.id, req.user.id);

    return res.json({
      message: completed ? 'Odat bajarildi! Baraka toping! 🌟' : 'Belgilash bekor qilindi',
      completed,
      date: dateStr,
      streak: newStreak
    });
  }));
}
