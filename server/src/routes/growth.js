import { db } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';

function recalculateGoalProgress(goalId) {
  const milestones = db.find('goal_milestones', m => m.goal_id === goalId);
  if (!milestones.length) return 0;
  const completed = milestones.filter(m => m.completed).length;
  const percent = Math.round((completed / milestones.length) * 100);
  db.update('goals', goalId, { progress: percent });
  return percent;
}

export function registerGrowthRoutes(app) {
  // 1. Get Goals with Milestones
  app.get('/api/growth/goals', requireAuth(async (req, res) => {
    const userId = req.user.id;
    const goals = db.find('goals', g => g.user_id === userId);

    const enriched = goals.map(g => {
      const milestones = db.find('goal_milestones', m => m.goal_id === g.id);
      return {
        ...g,
        milestones
      };
    });

    return res.json({ goals: enriched });
  }));

  // 2. Create Goal
  app.post('/api/growth/goals', requireAuth(async (req, res) => {
    const { title, category, deadline, milestones } = req.body;

    if (!title || !title.trim()) {
      return res.error('Maqsad nomi kiritilishi shart');
    }

    const goal = db.insert('goals', {
      user_id: req.user.id,
      title: title.trim(),
      category: category || 'Umumiy',
      deadline: deadline || '',
      progress: 0
    });

    const createdMilestones = [];
    if (Array.isArray(milestones)) {
      milestones.forEach(mTitle => {
        if (mTitle && typeof mTitle === 'string' && mTitle.trim()) {
          const m = db.insert('goal_milestones', {
            goal_id: goal.id,
            title: mTitle.trim(),
            completed: false
          });
          createdMilestones.push(m);
        }
      });
    }

    return res.json({
      message: 'Maqsad muvaffaqiyatli qo\'shildi!',
      goal: {
        ...goal,
        milestones: createdMilestones
      }
    }, 201);
  }));

  // 3. Update Goal
  app.put('/api/growth/goals/:id', requireAuth(async (req, res, params) => {
    const goal = db.findById('goals', params.id);
    if (!goal || goal.user_id !== req.user.id) {
      return res.error('Maqsad topilmadi', 404);
    }

    const { title, category, deadline } = req.body;
    const updates = {};
    if (title) updates.title = title.trim();
    if (category) updates.category = category;
    if (deadline !== undefined) updates.deadline = deadline;

    const updated = db.update('goals', goal.id, updates);
    return res.json({ message: 'Maqsad yangilandi', goal: updated });
  }));

  // 4. Delete Goal
  app.delete('/api/growth/goals/:id', requireAuth(async (req, res, params) => {
    const goal = db.findById('goals', params.id);
    if (!goal || goal.user_id !== req.user.id) {
      return res.error('Maqsad topilmadi', 404);
    }

    db.deleteWhere('goal_milestones', m => m.goal_id === goal.id);
    db.delete('goals', goal.id);

    return res.json({ message: 'Maqsad va barcha bosqichlari o\'chirildi' });
  }));

  // 5. Add milestone to goal
  app.post('/api/growth/goals/:id/milestones', requireAuth(async (req, res, params) => {
    const goal = db.findById('goals', params.id);
    if (!goal || goal.user_id !== req.user.id) {
      return res.error('Maqsad topilmadi', 404);
    }

    const { title } = req.body;
    if (!title || !title.trim()) {
      return res.error('Bosqich nomi kiritilishi shart');
    }

    const milestone = db.insert('goal_milestones', {
      goal_id: goal.id,
      title: title.trim(),
      completed: false
    });

    const newProgress = recalculateGoalProgress(goal.id);

    return res.json({
      message: 'Kichik bosqich qo\'shildi',
      milestone,
      progress: newProgress
    });
  }));

  // 6. Toggle milestone completion
  app.put('/api/growth/milestones/:id/toggle', requireAuth(async (req, res, params) => {
    const milestone = db.findById('goal_milestones', params.id);
    if (!milestone) {
      return res.error('Bosqich topilmadi', 404);
    }

    const goal = db.findById('goals', milestone.goal_id);
    if (!goal || goal.user_id !== req.user.id) {
      return res.error('Ruxsat berilmagan', 403);
    }

    const updated = db.update('goal_milestones', milestone.id, {
      completed: !milestone.completed
    });

    const newProgress = recalculateGoalProgress(goal.id);

    return res.json({
      message: updated.completed ? 'Bosqich bajarildi! 👍' : 'Bosqich qaytarildi',
      milestone: updated,
      progress: newProgress
    });
  }));

  // 7. Get Journal Entries & Trends
  app.get('/api/growth/journal', requireAuth(async (req, res) => {
    const userId = req.user.id;
    const entries = db.find('journal_entries', j => j.user_id === userId)
      .sort((a, b) => new Date(b.date || b.created_at) - new Date(a.date || a.created_at));

    // Formatted for charts
    const chartData = [...entries].reverse().slice(-14).map(e => ({
      date: e.date.slice(5), // MM-DD
      kayfiyat: e.mood_score || 5,
      ishonch: e.confidence_score || 5
    }));

    return res.json({
      entries,
      chartData
    });
  }));

  // 8. Create or Update Journal Entry
  app.post('/api/growth/journal', requireAuth(async (req, res) => {
    const { date, mood_score, confidence_score, tags, note } = req.body;
    const userId = req.user.id;

    const entryDate = date || new Date().toISOString().split('T')[0];
    const existing = db.findOne('journal_entries', j => j.user_id === userId && j.date === entryDate);

    const payload = {
      date: entryDate,
      mood_score: Math.min(10, Math.max(1, Number(mood_score) || 5)),
      confidence_score: Math.min(10, Math.max(1, Number(confidence_score) || 5)),
      tags: typeof tags === 'string' ? tags : JSON.stringify(tags || []),
      note: (note || '').trim()
    };

    let saved;
    if (existing) {
      saved = db.update('journal_entries', existing.id, payload);
    } else {
      saved = db.insert('journal_entries', {
        user_id: userId,
        ...payload
      });
    }

    return res.json({
      message: 'Kundalik muvaffaqiyatli saqlandi! 📖',
      entry: saved
    });
  }));

  // 9. Study & Focus Efficiency by Category
  app.get('/api/growth/study-stats', requireAuth(async (req, res) => {
    const userId = req.user.id;
    const sessions = db.find('focus_sessions', s => s.user_id === userId);

    const categoryMap = {};
    sessions.forEach(s => {
      const cat = s.category || 'Umumiy';
      if (!categoryMap[cat]) {
        categoryMap[cat] = { category: cat, minutes: 0, sessionsCount: 0 };
      }
      categoryMap[cat].minutes += (s.duration_minutes || 0);
      categoryMap[cat].sessionsCount += 1;
    });

    const breakdown = Object.values(categoryMap).map(c => ({
      ...c,
      hours: +(c.minutes / 60).toFixed(1)
    }));

    return res.json({
      breakdown,
      totalFocusHours: +(sessions.reduce((acc, s) => acc + (s.duration_minutes || 0), 0) / 60).toFixed(1)
    });
  }));
}
