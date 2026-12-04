import { db } from './database.js';
import { hashPassword } from '../utils/hash.js';

export function seedDatabase() {
  const existingUser = db.findOne('users', u => u.email === 'demo@focusai.uz');
  if (existingUser) {
    return existingUser;
  }

  console.log('Seeding initial demo data for FocusAI...');

  // 1. Demo User
  const demoUser = db.insert('users', {
    id: 'user_demo_001',
    email: 'demo@focusai.uz',
    name: 'Javohirbek',
    password_hash: hashPassword('demo123'),
    avatar: '👨‍💻',
    daily_focus_target: 120, // 120 daqiqa
    theme: 'light',
    language: 'uz'
  });

  const now = new Date();
  const getPastDate = (daysAgo, hours = 10) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    d.setHours(hours, 0, 0, 0);
    return d.toISOString();
  };
  const getPastDateString = (daysAgo) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
  };

  // 2. Focus Sessions (last 7 days)
  const sessions = [
    { task_name: 'React arxitekturasini o\'rganish', category: 'Dasturlash', duration_minutes: 50, mode: 'deep', completed_at: getPastDate(0, 11) },
    { task_name: 'AI promptlar bilan ishlash', category: 'Sun\'iy intellekt', duration_minutes: 25, mode: 'pomodoro', completed_at: getPastDate(0, 15) },
    { task_name: 'Ingliz tili reading mashqlari', category: 'Tillar', duration_minutes: 45, mode: 'custom', completed_at: getPastDate(1, 10) },
    { task_name: 'Algoritmlar va ma\'lumotlar tuzilmasi', category: 'Dasturlash', duration_minutes: 50, mode: 'deep', completed_at: getPastDate(1, 16) },
    { task_name: 'Atomik odatlar kitobini tahlil qilish', category: 'Kitobxonlik', duration_minutes: 30, mode: 'pomodoro', completed_at: getPastDate(2, 9) },
    { task_name: 'TypeScript generics mashqlari', category: 'Dasturlash', duration_minutes: 50, mode: 'deep', completed_at: getPastDate(2, 14) },
    { task_name: 'IELTS Writing Task 2 insho', category: 'Tillar', duration_minutes: 40, mode: 'custom', completed_at: getPastDate(3, 11) },
    { task_name: 'Backend API xavfsizligi', category: 'Dasturlash', duration_minutes: 50, mode: 'deep', completed_at: getPastDate(4, 15) },
    { task_name: 'Fokus meditatsiyasi va rejalashtirish', category: 'Shaxsiy o\'sish', duration_minutes: 25, mode: 'pomodoro', completed_at: getPastDate(5, 8) },
    { task_name: 'Clean Code tamoyillari', category: 'Dasturlash', duration_minutes: 60, mode: 'deep', completed_at: getPastDate(6, 17) }
  ];

  sessions.forEach(s => {
    db.insert('focus_sessions', {
      user_id: demoUser.id,
      ...s
    });
  });

  // 3. Habits
  const habitsData = [
    { name: 'Kitob o\'qish (kamida 20 sahifa)', emoji: '📖', frequency: 'har_kuni' },
    { name: 'Ertalabki badantarbiya va nafas mashqlari', emoji: '🏃‍♂️', frequency: 'har_kuni' },
    { name: '10 ta yangi xorijiy so\'z yodlash', emoji: '🇬🇧', frequency: 'har_kuni' },
    { name: 'Kunlik 2 litr toza suv ichish', emoji: '💧', frequency: 'har_kuni' },
    { name: 'Kechki reja va sarhisob qilish', emoji: '📝', frequency: 'har_kuni' }
  ];

  const createdHabits = habitsData.map(h => {
    return db.insert('habits', {
      user_id: demoUser.id,
      ...h
    });
  });

  // Habit check-in logs for last 7 days (creating active streaks!)
  for (let daysAgo = 6; daysAgo >= 0; daysAgo--) {
    const dateStr = getPastDateString(daysAgo);
    createdHabits.forEach((habit, idx) => {
      // 85% completion rate to make realistic streak
      const shouldComplete = idx < 4 || (daysAgo % 2 === 0);
      if (shouldComplete) {
        db.insert('habit_logs', {
          habit_id: habit.id,
          user_id: demoUser.id,
          date: dateStr,
          completed: true
        });
      }
    });
  }

  // 4. Goals and Milestones
  const g1 = db.insert('goals', {
    user_id: demoUser.id,
    title: 'Full-stack AI mahsulot ishlab chiqish va ishga tushirish',
    category: 'Karyera',
    deadline: '2026-12-31',
    progress: 75
  });
  db.insert('goal_milestones', { goal_id: g1.id, title: 'Arxitektura va ma\'lumotlar bazasini loyihalash', completed: true });
  db.insert('goal_milestones', { goal_id: g1.id, title: 'AI streaming API xizmatini ulash', completed: true });
  db.insert('goal_milestones', { goal_id: g1.id, title: 'Pomodoro va fon audiosi integratsiyasi', completed: true });
  db.insert('goal_milestones', { goal_id: g1.id, title: 'Foydalanuvchi sinovlaridan o\'tkazish', completed: false });

  const g2 = db.insert('goals', {
    user_id: demoUser.id,
    title: 'IELTS imtihonidan 7.5+ ball olish',
    category: 'O\'qish',
    deadline: '2026-11-30',
    progress: 60
  });
  db.insert('goal_milestones', { goal_id: g2.id, title: 'Grammatika va akademik leksikani takrorlash', completed: true });
  db.insert('goal_milestones', { goal_id: g2.id, title: 'Reading va Listening bo\'yicha 15 ta to\'liq test', completed: true });
  db.insert('goal_milestones', { goal_id: g2.id, title: 'Writing Task 1 va 2 bo\'yicha haftalik 4 ta insho', completed: false });
  db.insert('goal_milestones', { goal_id: g2.id, title: 'Speaking mock imtihonlar topshirish', completed: false });

  const g3 = db.insert('goals', {
    user_id: demoUser.id,
    title: 'Kunlik kamida 2 soat to\'liq chuqur fokus rejimiga erishish',
    category: 'Shaxsiy o\'sish',
    deadline: '2026-12-15',
    progress: 85
  });
  db.insert('goal_milestones', { goal_id: g3.id, title: 'Telefon bildirishnomalarini fokus paytida o\'chirish', completed: true });
  db.insert('goal_milestones', { goal_id: g3.id, title: 'Kunlik 25/5 Pomodoro rejimini yo\'lga qo\'yish', completed: true });
  db.insert('goal_milestones', { goal_id: g3.id, title: 'Ketma-ket 14 kunlik streakka erishish', completed: false });

  // 5. Confidence and Mood Journal entries
  db.insert('journal_entries', {
    user_id: demoUser.id,
    date: getPastDateString(2),
    mood_score: 8,
    confidence_score: 8,
    tags: JSON.stringify(['Motivatsiyalangan', 'Diqqatli']),
    note: 'Bugun 50 daqiqalik chuqur fokus sessiyasi juda unumli o\'tdi. Dasturlashdagi murakkab algoritm muammosini hal qildim.'
  });

  db.insert('journal_entries', {
    user_id: demoUser.id,
    date: getPastDateString(1),
    mood_score: 9,
    confidence_score: 9,
    tags: JSON.stringify(['Xursand', 'Ishonchli', 'G\'ayratli']),
    note: 'Barcha rejalashtirilgan odatlarni bajardim. Ertalabki nafas mashqi va yugurish kun davomida tetik saqladi.'
  });

  db.insert('journal_entries', {
    user_id: demoUser.id,
    date: getPastDateString(0),
    mood_score: 9,
    confidence_score: 9,
    tags: JSON.stringify(['Motivatsiyalangan', 'Fokuslangan']),
    note: 'Yangi loyiha ustida ishlashni boshladim. O\'z kuchimga ishonch juda yuqori!'
  });

  // 6. Default AI Murabbiy Chat Conversation
  const conv = db.insert('chat_conversations', {
    user_id: demoUser.id,
    title: 'Kundalik adaptiv coaching va yo\'nalish'
  });

  db.insert('chat_messages', {
    conversation_id: conv.id,
    role: 'assistant',
    content: 'Salom, Javohirbek! Men sizning shaxsiy AI produktivlik murabbiyingizman. 🎯\n\nBugun diqqatingizni qaysi muhim vazifaga qaratmoqchisiz? Sizning bugungi rejangiz va faol maqsadlaringiz asosida yordam berishga tayyorman!'
  });

  console.log('Demo data successfully seeded for:', demoUser.email);
  return demoUser;
}
