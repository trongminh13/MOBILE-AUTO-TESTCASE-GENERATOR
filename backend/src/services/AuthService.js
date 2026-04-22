const { createClient } = require('@supabase/supabase-js');
const supabase = require('../config/database');
const { ApiError } = require('../middleware/errorHandler');
const {
  SUPABASE_AUTH_REDIRECT_URL,
  SUPABASE_URL,
  SUPABASE_SERVICE_KEY,
} = require('../config/environment');

class AuthService {
  resolveRedirectUrl(payload) {
    const redirectTo = typeof payload?.redirect_to === 'string'
      ? payload.redirect_to.trim()
      : '';
    return redirectTo || SUPABASE_AUTH_REDIRECT_URL;
  }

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
        emailRedirectTo: this.resolveRedirectUrl(payload),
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
        redirectTo: this.resolveRedirectUrl(payload),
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

  async requestPasswordReset(payload) {
    const email = payload?.email?.trim();
    if (!email) {
      throw new ApiError(400, 'Email is required');
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: this.resolveRedirectUrl(payload),
    });

    if (error) {
      throw new ApiError(400, error.message);
    }

    return { sent: true };
  }

  async updatePassword(accessToken, payload) {
    if (!accessToken) {
      throw new ApiError(401, 'Missing access token');
    }

    const password = payload?.password;
    if (!password || password.length < 8) {
      throw new ApiError(400, 'Password must be at least 8 characters');
    }

    const supabaseWithToken = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
      global: {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    });

    const { data, error } = await supabaseWithToken.auth.updateUser({ password });
    if (error) {
      throw new ApiError(400, error.message);
    }

    return {
      user: data?.user || null,
    };
  }
}

module.exports = new AuthService();
