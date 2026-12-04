import { App } from './app.js';
import { config } from './config.js';
import { seedDatabase } from './db/seed.js';
import { registerAuthRoutes } from './routes/auth.js';
import { registerFocusRoutes } from './routes/focus.js';
import { registerHabitRoutes } from './routes/habits.js';
import { registerGrowthRoutes } from './routes/growth.js';
import { registerStatsRoutes } from './routes/stats.js';
import { registerAiRoutes } from './routes/ai.js';

const app = new App();

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'FocusAI Server',
    version: '1.0.0',
    time: new Date().toISOString()
  });
});

// Register all modular routes
registerAuthRoutes(app);
registerFocusRoutes(app);
registerHabitRoutes(app);
registerGrowthRoutes(app);
registerStatsRoutes(app);
registerAiRoutes(app);

// Seed database on startup
try {
  seedDatabase();
} catch (err) {
  console.error('Database seed error:', err);
}

// Start Server
const server = app.listen(config.port, () => {
  console.log(`===============================================`);
  console.log(`🚀 FocusAI Backend server muvaffaqiyatli ishga tushdi!`);
  console.log(`📍 Port: http://localhost:${config.port}`);
  console.log(`🤖 AI Provayderi: ${config.aiProvider} (${config.aiModel})`);
  console.log(`🔑 AI_API_KEY: ${config.aiApiKey ? 'Mavjud (sozlangan)' : 'Kiritilmagan (O\'zbekcha adaptiv simulyator faol)'}`);
  console.log(`===============================================`);
});

export default server;
