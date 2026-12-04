import { db } from '../db/database.js';
import { hashPassword, verifyPassword } from '../utils/hash.js';
import { signToken } from '../utils/jwt.js';
import { requireAuth } from '../middleware/auth.js';
import { config } from '../config.js';

export function registerAuthRoutes(app) {
  // 1. Register
  app.post('/api/auth/register', async (req, res) => {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.error('Email, parol va ism kiritilishi shart');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.error('Noto\'g\'ri email formati');
    }

    if (password.length < 6) {
      return res.error('Parol kamida 6 ta belgidan iborat bo\'lishi kerak');
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = db.findOne('users', u => u.email === normalizedEmail);
    if (existing) {
      return res.error('Ushbu email bilan ro\'yxatdan o\'tilgan. Kirish sahifasidan foydalaning');
    }

    const newUser = db.insert('users', {
      email: normalizedEmail,
      name: name.trim(),
      password_hash: hashPassword(password),
      avatar: '🌟',
      daily_focus_target: 120,
      theme: 'light',
      language: 'uz'
    });

    const token = signToken({ userId: newUser.id, email: newUser.email }, config.jwtSecret);

    const { password_hash, ...safeUser } = newUser;
    return res.json({
      message: 'Muvaffaqiyatli ro\'yxatdan o\'tdingiz!',
      token,
      user: safeUser
    }, 201);
  });

  // 2. Login
  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.error('Email va parolni kiriting');
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = db.findOne('users', u => u.email === normalizedEmail);
    if (!user) {
      return res.error('Email yoki parol noto\'g\'ri');
    }

    const isMatch = verifyPassword(password, user.password_hash);
    if (!isMatch) {
      return res.error('Email yoki parol noto\'g\'ri');
    }

    const token = signToken({ userId: user.id, email: user.email }, config.jwtSecret);
    const { password_hash, ...safeUser } = user;

    return res.json({
      message: 'Xush kelibsiz!',
      token,
      user: safeUser
    });
  });

  // 3. Me (Current User)
  app.get('/api/auth/me', requireAuth(async (req, res) => {
    const { password_hash, ...safeUser } = req.user;
    return res.json({ user: safeUser });
  }));

  // 4. Update Profile
  app.put('/api/auth/profile', requireAuth(async (req, res) => {
    const { name, avatar, daily_focus_target, theme, language } = req.body;
    const updates = {};

    if (name && name.trim()) updates.name = name.trim();
    if (avatar) updates.avatar = avatar;
    if (daily_focus_target && Number(daily_focus_target) > 0) {
      updates.daily_focus_target = Number(daily_focus_target);
    }
    if (theme) updates.theme = theme;
    if (language) updates.language = language;

    const updated = db.update('users', req.user.id, updates);
    const { password_hash, ...safeUser } = updated;

    return res.json({
      message: 'Profil muvaffaqiyatli yangilandi',
      user: safeUser
    });
  }));

  // 5. Change Password
  app.put('/api/auth/change-password', requireAuth(async (req, res) => {
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return res.error('Joriy parol va yangi parolni kiriting');
    }

    if (new_password.length < 6) {
      return res.error('Yangi parol kamida 6 ta belgidan iborat bo\'lishi lozim');
    }

    const user = db.findById('users', req.user.id);
    const isCurrentValid = verifyPassword(current_password, user.password_hash);
    if (!isCurrentValid) {
      return res.error('Joriy parol noto\'g\'ri kiritildi');
    }

    db.update('users', user.id, {
      password_hash: hashPassword(new_password)
    });

    return res.json({ message: 'Parol muvaffaqiyatli o\'zgartirildi' });
  }));

  // 6. Export all user data as JSON
  app.get('/api/auth/export-data', requireAuth(async (req, res) => {
    const userId = req.user.id;
    const { password_hash, ...safeUser } = req.user;

    const exportBundle = {
      exportDate: new Date().toISOString(),
      user: safeUser,
      focusSessions: db.find('focus_sessions', s => s.user_id === userId),
      habits: db.find('habits', h => h.user_id === userId),
      habitLogs: db.find('habit_logs', l => l.user_id === userId),
      goals: db.find('goals', g => g.user_id === userId),
      milestones: db.find('goal_milestones', m => {
        const goal = db.findById('goals', m.goal_id);
        return goal && goal.user_id === userId;
      }),
      journalEntries: db.find('journal_entries', j => j.user_id === userId),
      chatHistory: db.find('chat_conversations', c => c.user_id === userId).map(conv => ({
        ...conv,
        messages: db.find('chat_messages', m => m.conversation_id === conv.id)
      }))
    };

    return res.json(exportBundle);
  }));

  // 7. Delete Account
  app.delete('/api/auth/account', requireAuth(async (req, res) => {
    const userId = req.user.id;

    // Delete user's conversations & messages
    const convs = db.find('chat_conversations', c => c.user_id === userId);
    convs.forEach(c => db.deleteWhere('chat_messages', m => m.conversation_id === c.id));
    db.deleteWhere('chat_conversations', c => c.user_id === userId);

    // Delete goals and milestones
    const goals = db.find('goals', g => g.user_id === userId);
    goals.forEach(g => db.deleteWhere('goal_milestones', m => m.goal_id === g.id));
    db.deleteWhere('goals', g => g.user_id === userId);

    // Delete habits and habit logs
    db.deleteWhere('habit_logs', l => l.user_id === userId);
    db.deleteWhere('habits', h => h.user_id === userId);

    // Delete focus sessions and journal
    db.deleteWhere('focus_sessions', s => s.user_id === userId);
    db.deleteWhere('journal_entries', j => j.user_id === userId);

    // Delete user
    db.delete('users', userId);

    return res.json({ message: 'Akkaunt va barcha ma\'lumotlar muvaffaqiyatli o\'chirildi' });
  }));
}
