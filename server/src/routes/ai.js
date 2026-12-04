import { db } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { aiService } from '../services/aiService.js';

export function registerAiRoutes(app) {
  // 1. Get all conversations
  app.get('/api/ai/conversations', requireAuth(async (req, res) => {
    const userId = req.user.id;
    const conversations = db.find('chat_conversations', c => c.user_id === userId)
      .sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at));

    return res.json({ conversations });
  }));

  // 2. Create conversation
  app.post('/api/ai/conversations', requireAuth(async (req, res) => {
    const { title } = req.body;
    const conv = db.insert('chat_conversations', {
      user_id: req.user.id,
      title: (title || 'Yangi suhbat').trim()
    });

    // Initial greeting
    db.insert('chat_messages', {
      conversation_id: conv.id,
      role: 'assistant',
      content: `Salom, ${req.user.name || 'do\'stim'}! 🎯 Men sizning AI produktivlik murabbiyingizman. Bugun qanday reja yoki masalada yordam beray?`
    });

    return res.json({ conversation: conv }, 201);
  }));

  // 3. Delete conversation
  app.delete('/api/ai/conversations/:id', requireAuth(async (req, res, params) => {
    const conv = db.findById('chat_conversations', params.id);
    if (!conv || conv.user_id !== req.user.id) {
      return res.error('Suhbat topilmadi', 404);
    }

    db.deleteWhere('chat_messages', m => m.conversation_id === conv.id);
    db.delete('chat_conversations', conv.id);

    return res.json({ message: 'Suhbat o\'chirildi' });
  }));

  // 4. Get conversation messages
  app.get('/api/ai/conversations/:id/messages', requireAuth(async (req, res, params) => {
    const conv = db.findById('chat_conversations', params.id);
    if (!conv || conv.user_id !== req.user.id) {
      return res.error('Suhbat topilmadi', 404);
    }

    const messages = db.find('chat_messages', m => m.conversation_id === conv.id)
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    return res.json({ messages });
  }));

  // 5. SSE Streaming Chat Endpoint
  app.post('/api/ai/chat/stream', requireAuth(async (req, res) => {
    const { conversation_id, message } = req.body;

    if (!message || !message.trim()) {
      return res.error('Xabar matni bo\'sh bo\'lishi mumkin emas');
    }

    const userId = req.user.id;
    let conv;
    if (conversation_id) {
      conv = db.findById('chat_conversations', conversation_id);
    }

    if (!conv || conv.user_id !== userId) {
      // Create new conversation automatically if none
      conv = db.insert('chat_conversations', {
        user_id: userId,
        title: message.trim().slice(0, 35) + (message.length > 35 ? '...' : '')
      });
    }

    // Save user's message
    db.insert('chat_messages', {
      conversation_id: conv.id,
      role: 'user',
      content: message.trim()
    });

    // Update conversation timestamp
    db.update('chat_conversations', conv.id, {
      updated_at: new Date().toISOString()
    });

    // Prepare adaptive context
    const todayStr = new Date().toISOString().split('T')[0];
    const todaySessions = db.find('focus_sessions', s => s.user_id === userId && s.completed_at && s.completed_at.startsWith(todayStr));
    const todayFocusMinutes = todaySessions.reduce((acc, s) => acc + (s.duration_minutes || 0), 0);
    const habits = db.find('habits', h => h.user_id === userId);
    const goals = db.find('goals', g => g.user_id === userId);

    const userContext = {
      todayFocusMinutes,
      targetMinutes: req.user.daily_focus_target || 120,
      habits,
      goals,
      streak: 5
    };

    // Fetch conversation message history
    const allMessages = db.find('chat_messages', m => m.conversation_id === conv.id)
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    // Setup SSE Headers
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*'
    });

    // Send conversationId first
    res.write(`data: ${JSON.stringify({ type: 'start', conversationId: conv.id })}\n\n`);

    let accumulatedContent = '';

    await aiService.streamChat({
      messages: allMessages.map(m => ({ role: m.role, content: m.content })),
      user: req.user,
      userContext,
      onChunk: (chunk) => {
        accumulatedContent += chunk;
        res.write(`data: ${JSON.stringify({ type: 'chunk', text: chunk })}\n\n`);
      },
      onComplete: () => {
        // Save assistant message to DB
        if (accumulatedContent.trim()) {
          db.insert('chat_messages', {
            conversation_id: conv.id,
            role: 'assistant',
            content: accumulatedContent.trim()
          });
        }
        res.write(`data: ${JSON.stringify({ type: 'done', conversationId: conv.id })}\n\n`);
        res.end();
      },
      onError: (err) => {
        res.write(`data: ${JSON.stringify({ type: 'error', error: err.message })}\n\n`);
        res.end();
      }
    });
  }));

  // 6. Daily coaching tip
  app.get('/api/ai/daily-tip', requireAuth(async (req, res) => {
    const tip = aiService.getDailyTip(req.user);
    return res.json({ tip });
  }));

  // 7. Recommend Habit
  app.post('/api/ai/recommend-habit', requireAuth(async (req, res) => {
    const { category } = req.body;
    const recommendation = aiService.recommendHabit(category || 'Umumiy');
    return res.json({ recommendation });
  }));

  // 8. Analyze Goal
  app.post('/api/ai/analyze-goal', requireAuth(async (req, res) => {
    const { title } = req.body;
    if (!title || !title.trim()) {
      return res.error('Maqsad nomi kiritilishi shart');
    }
    const analysis = aiService.analyzeGoal(title.trim());
    return res.json({ analysis });
  }));

  // 9. Recommend Relaxation
  app.post('/api/ai/recommend-relaxation', requireAuth(async (req, res) => {
    const { state } = req.body;
    const recommendation = aiService.recommendRelaxation(state);
    return res.json({ recommendation });
  }));
}
