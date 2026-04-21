const supabase = require('../config/database');
const { ApiError } = require('../middleware/errorHandler');
const { SUPABASE_AUTH_REDIRECT_URL } = require('../config/environment');

class AuthService {
  async signUp(payload) {
    const email = payload?.email?.trim();
    const password = payload?.password;

    if (!email || !password) {
      throw new ApiError(400, 'Email and password are required');
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          company_name: payload?.company_name || '',
          company_email: payload?.company_email || '',
          job_title: payload?.job_title || '',
        },
        emailRedirectTo: payload?.redirect_to || SUPABASE_AUTH_REDIRECT_URL,
      },
    });

    if (error) {
      throw new ApiError(400, error.message);
    }

    return {
      session: data?.session || null,
      user: data?.user || null,
    };
  }

  async signIn(payload) {
    const email = payload?.email?.trim();
    const password = payload?.password;

    if (!email || !password) {
      throw new ApiError(400, 'Email and password are required');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw new ApiError(401, error.message);
    }

    return {
      session: data?.session || null,
      user: data?.user || null,
    };
  }

  async getOAuthUrl(payload) {
    const provider = payload?.provider;
    if (!provider || !['google', 'github'].includes(provider)) {
      throw new ApiError(400, 'OAuth provider must be google or github');
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: payload?.redirect_to || SUPABASE_AUTH_REDIRECT_URL,
        skipBrowserRedirect: true,
      },
    });

    if (error) {
      throw new ApiError(400, error.message);
    }

    return { url: data?.url || null };
  }

  async getCurrentUser(accessToken) {
    if (!accessToken) {
      throw new ApiError(401, 'Missing access token');
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);
    if (error || !user) {
      throw new ApiError(401, error ? error.message : 'Invalid token');
    }

    return user;
  }
}

module.exports = new AuthService();
