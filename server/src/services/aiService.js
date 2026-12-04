import { config } from '../config.js';
import { buildAdaptiveSystemPrompt, getFallbackChatResponse } from './coachPrompts.js';

/**
 * Universal Streaming AI Service
 * Supports: OpenAI, Google Gemini, Groq, DeepSeek, Claude (via OpenAI compat), Ollama
 * Fallback: Contextual, intelligent Uzbek productivity coach simulator
 */
export class AIService {
  constructor() {
    this.provider = config.aiProvider || 'gemini';
    this.model = config.aiModel || 'gemini-1.5-flash';
    this.apiKey = config.aiApiKey || '';
    this.baseUrl = config.aiBaseUrl || '';
  }

  /**
   * Stream a chat completion to an SSE-compatible chunk receiver
   */
  async streamChat({ messages, user, userContext, onChunk, onComplete, onError }) {
    const systemPrompt = buildAdaptiveSystemPrompt(user, userContext);
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user')?.content || '';

    // If no API key provided, stream using adaptive Uzbek coach simulation
    if (!this.apiKey) {
      console.log('AI_API_KEY is not configured. Using adaptive Uzbek coaching simulator.');
      await this.streamSimulatedResponse(lastUserMessage, user, userContext, onChunk, onComplete);
      return;
    }

    try {
      // 1. Gemini Direct or OpenAI-compatible endpoint
      if (this.provider === 'gemini') {
        await this.streamGemini({ messages, systemPrompt, onChunk, onComplete });
      } else {
        // OpenAI, Groq, DeepSeek, Ollama compatible
        await this.streamOpenAICompat({ messages, systemPrompt, onChunk, onComplete });
      }
    } catch (err) {
      console.error('External AI stream error, falling back to simulated coach:', err.message);
      await this.streamSimulatedResponse(lastUserMessage, user, userContext, onChunk, onComplete);
    }
  }

  async streamGemini({ messages, systemPrompt, onChunk, onComplete }) {
    // Google Gemini API v1beta endpoint
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:streamGenerateContent?alt=sse&key=${this.apiKey}`;

    const contents = [];
    // Convert messages
    messages.forEach(m => {
      contents.push({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      });
    });

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        systemInstruction: {
          parts: [{ text: systemPrompt }]
        },
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1500
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API error [${response.status}]: ${errText}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop(); // keep last unfinished line

      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('data: ')) {
          try {
            const json = JSON.parse(trimmed.slice(6));
            const textChunk = json.candidates?.[0]?.content?.parts?.[0]?.text;
            if (textChunk) {
              onChunk(textChunk);
            }
          } catch (e) {
            // Ignore parse errors on ping/metadata
          }
        }
      }
    }

    onComplete();
  }

  async streamOpenAICompat({ messages, systemPrompt, onChunk, onComplete }) {
    let endpoint = this.baseUrl;
    if (!endpoint) {
      if (this.provider === 'groq') {
        endpoint = 'https://api.groq.com/openai/v1/chat/completions';
      } else if (this.provider === 'deepseek') {
        endpoint = 'https://api.deepseek.com/v1/chat/completions';
      } else {
        endpoint = 'https://api.openai.com/v1/chat/completions';
      }
    }

    const formattedMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.map(m => ({ role: m.role, content: m.content }))
    ];

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: this.model || 'gpt-4o-mini',
        messages: formattedMessages,
        stream: true,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`AI Provider API error [${response.status}]: ${errText}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();

      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('data: ')) {
          const payload = trimmed.slice(6);
          if (payload === '[DONE]') {
            onComplete();
            return;
          }
          try {
            const parsed = JSON.parse(payload);
            const token = parsed.choices?.[0]?.delta?.content;
            if (token) {
              onChunk(token);
            }
          } catch (e) {}
        }
      }
    }

    onComplete();
  }

  /**
   * Simulated realistic streaming response in Uzbek
   */
  async streamSimulatedResponse(userMessage, user, context, onChunk, onComplete) {
    const fullText = getFallbackChatResponse(userMessage, user, context);
    // Split by words/spaces to simulate natural token streaming
    const tokens = fullText.split(/(\s+)/);

    for (let i = 0; i < tokens.length; i++) {
      onChunk(tokens[i]);
      // Small natural jitter between 15ms and 35ms
      await new Promise(r => setTimeout(r, 20));
    }

    onComplete();
  }

  /**
   * Generate Daily Coaching Tip
   */
  getDailyTip(user, stats = {}) {
    const tips = [
      {
        title: "Diqqatni bir narsaga qaratish siri",
        text: "Bir vaqtning o'zida ko'p ish qilish (multitasking) miya quvvatini 40% ga kamaytiradi. Bugun faqat bitta muhim vazifani tanlang va unga 25 daqiqa to'liq sho'ng'ing.",
        category: "Fokus"
      },
      {
        title: "Atomik odatlar qoidasi",
        text: "Har kuni atigi 1% ga yaxshilanish bir yil davomida sizni 37 barobar kuchliroq qiladi. Katta maqsadlarni emas, kichik kundalik odatlarni qadrilang.",
        category: "Odatlar"
      },
      {
        title: "Miyani charchoqdan himoyalash",
        text: "Har 50 daqiqalik chuqur mehnatdan so'ng 5-10 daqiqa ekranlardan uzoqlashing va ko'zlaringizni bo'shashtiring. Bu quvvatni kun oxirigacha yetkazadi.",
        category: "Salomatlik"
      },
      {
        title: "Ishonchni mustahkamlash",
        text: "O'zingizga bo'lgan ishonch berilgan va'dalarni bajarishdan tug'iladi. Bugun o'zingizga bergan bitta kichik va'dani (masalan: 10 daqiqa kitob o'qish) so'zsiz bajaring.",
        category: "Ishonch"
      }
    ];

    const dayIndex = new Date().getDate() % tips.length;
    return tips[dayIndex];
  }

  /**
   * Recommend Habit based on category
   */
  recommendHabit(goalCategory = 'Umumiy') {
    const recommendations = {
      'Dasturlash': { name: 'Kunlik 1 ta algoritm yechish (LeetCode)', emoji: '💻', frequency: 'har_kuni' },
      'Tillar': { name: '10 ta yangi xorijiy so\'z va misol tuzish', emoji: '🗣️', frequency: 'har_kuni' },
      'O\'qish': { name: '25 daqiqa konspektsiz faol eslash (Active Recall)', emoji: '📚', frequency: 'har_kuni' },
      'Salomatlik': { name: 'Kunlik 10 daqiqa to\'liq cho\'zilish (stretching)', emoji: '🧘‍♂️', frequency: 'har_kuni' },
      'Umumiy': { name: 'Har ertalab kunlik 3 ta ustuvor vazifani belgilash', emoji: '🎯', frequency: 'har_kuni' }
    };

    return recommendations[goalCategory] || recommendations['Umumiy'];
  }

  /**
   * Break down goal into actionable milestones
   */
  analyzeGoal(goalTitle) {
    return {
      title: goalTitle,
      advice: `Ushbu maqsadga muvaffaqiyatli erishish uchun haftalik izchillik va natijalarni doimiy o'lchab borish tavsiya etiladi. Avval poydevorni mustahkamlang, keyin esa amaliy mashqlarni oshirib boring.`,
      suggestedMilestones: [
        'Kerakli o\'quv manbalari va rejani aniqlashtirish',
        'Boshlang\'ich 50% nazariy va amaliy qismini yakunlash',
        'O\'rganilganlarni real loyihada yoki amalda qo\'llash',
        'Yakuniy natijani tahlil qilish va xatolarni to\'g\'rilash'
      ]
    };
  }

  /**
   * Recommend Relaxation Exercise
   */
  recommendRelaxation(state = 'charchoq') {
    if (state === 'stress' || state === 'xavotir') {
      return {
        type: '4-7-8',
        name: '4-7-8 Chuqur Tinchlanish Mashqi',
        duration: 4,
        description: 'Asab tizimini tezda tinchlantiradi, yurak urishini me\'yorlashtiradi va stress gormonlarini kamaytiradi.'
      };
    }

    if (state === 'chalg\'ish' || state === 'diqqatsizlik') {
      return {
        type: 'box',
        name: 'Box Breathing (Kvadrat Nafas)',
        duration: 5,
        description: 'Miyaning prefrontal qobig\'ini faollashtirib, diqqat va diqqatni jamlash qobiliyatini tiklaydi.'
      };
    }

    return {
      type: 'stretch',
      name: '20-20-20 Ko\'z va Bo\'yin mashqi',
      duration: 3,
      description: 'Ekran qarshisida uzoq o\'tirishdan kelib chiqqan ko\'z charchog\'i va bo\'yin mushaklari tarangligini yo\'qotadi.'
    };
  }
}

export const aiService = new AIService();
