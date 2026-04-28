const { createClient } = require('@supabase/supabase-js');
const { SUPABASE_URL, SUPABASE_ANON_KEY } = require('../config/environment');

// Dedicated client for auth validation only — never used for DB/storage operations
// Keeps service_role client in database.js uncontaminated
const authClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const queryToken = req.query?.access_token;
  const tokenFromHeader = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.split(' ')[1]
    : null;
  const token = tokenFromHeader || queryToken;

  if (!token) {
    return res.status(401).json({
      error: 'Unauthenticated',
      message: 'Missing or invalid access token'
    });
  }

  try {
    const { data: { user }, error } = await authClient.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({
        error: 'Unauthenticated',
        message: error ? error.message : 'Invalid token'
      });
    }

    req.user = user;
    req.accessToken = token;
    next();
  } catch (err) {
    console.error('[AuthMiddleware] Error:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to authenticate user'
    });
  }
};

module.exports = authMiddleware;
