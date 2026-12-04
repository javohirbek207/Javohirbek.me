import { db } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';

export function registerFocusRoutes(app) {
  // 1. Save completed focus session
  app.post('/api/focus/sessions', requireAuth(async (req, res) => {
    const { task_name, category, duration_minutes, mode } = req.body;

    if (!duration_minutes || Number(duration_minutes) <= 0) {
      return res.error('Sessiya davomiyligi musbat son bo\'lishi shart');
    }

    const session = db.insert('focus_sessions', {
      user_id: req.user.id,
      task_name: task_name ? task_name.trim() : 'Diqqat sessiyasi',
      category: category ? category.trim() : 'Umumiy',
      duration_minutes: Math.round(Number(duration_minutes)),
      mode: mode || 'pomodoro',
      completed_at: new Date().toISOString()
    });

    return res.json({
      message: 'Fokus sessiyasi muvaffaqiyatli saqlandi! 🎉',
      session
    }, 201);
  }));

  // 2. Get focus sessions list
  app.get('/api/focus/sessions', requireAuth(async (req, res) => {
    const limit = parseInt(req.query.limit || '20', 10);
    const sessions = db.find('focus_sessions', s => s.user_id === req.user.id)
      .sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at))
      .slice(0, limit);

    return res.json({ sessions });
  }));

  // 3. Get focus summary stats
  app.get('/api/focus/stats', requireAuth(async (req, res) => {
    const userId = req.user.id;
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    const allSessions = db.find('focus_sessions', s => s.user_id === userId);

    let todayMinutes = 0;
    const categoryMinutes = {};

    allSessions.forEach(s => {
      const sDate = s.completed_at ? s.completed_at.split('T')[0] : '';
      if (sDate === todayStr) {
        todayMinutes += (s.duration_minutes || 0);
      }
      const cat = s.category || 'Umumiy';
      categoryMinutes[cat] = (categoryMinutes[cat] || 0) + (s.duration_minutes || 0);
    });

    const categoryBreakdown = Object.entries(categoryMinutes).map(([name, minutes]) => ({
      name,
      minutes,
      hours: +(minutes / 60).toFixed(1)
    }));

    return res.json({
      todayMinutes,
      totalSessions: allSessions.length,
      categoryBreakdown
    });
  }));
}
