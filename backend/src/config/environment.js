require('dotenv').config();

const config = {
  PORT: parseInt(process.env.PORT, 10) || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',

  // Supabase
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_SERVICE_KEY: process.env.SUPABASE_SERVICE_KEY,
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
  SUPABASE_STORAGE_BUCKET: process.env.SUPABASE_STORAGE_BUCKET || 'documents',
  SUPABASE_AUTH_REDIRECT_URL: process.env.SUPABASE_AUTH_REDIRECT_URL || 'http://localhost:5173/auth',

  // AI Agents
  AGENTS_BASE_URL: process.env.AGENTS_BASE_URL || 'http://localhost:8000',

  // Upload limits
  MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE, 10) || 10 * 1024 * 1024, // 10MB
};

module.exports = config;
