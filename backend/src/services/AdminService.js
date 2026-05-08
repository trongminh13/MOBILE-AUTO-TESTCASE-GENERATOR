const jwt = require('jsonwebtoken');
const supabase = require('../config/database');
const AdminUser = require('../models/AdminUser');
const UserSubscription = require('../models/UserSubscription');
const Plan = require('../models/Plan');
const UsageLog = require('../models/UsageLog');
const DashboardService = require('./DashboardService');
const { ADMIN_JWT_SECRET, ADMIN_JWT_EXPIRES_IN } = require('../config/environment');
const { ApiError } = require('../middleware/errorHandler');

class AdminService {
  // ─── Auth ────────────────────────────────────────────────────────────────

  async login(email, password) {
    const row = await AdminUser.findByEmail(email);
    if (!row) throw new ApiError(401, 'Invalid credentials');
    if (!row.is_active) throw new ApiError(403, 'Admin account is deactivated');

    const ok = await AdminUser.verifyPassword(password, row.password_hash);
    if (!ok) throw new ApiError(401, 'Invalid credentials');

    const token = jwt.sign(
      { sub: row.id, email: row.email },
      ADMIN_JWT_SECRET,
      { expiresIn: ADMIN_JWT_EXPIRES_IN },
    );
    return { token, admin: AdminUser._mapSafe(row) };
  }

  async createAdmin({ email, password, fullName }, actingAdminId) {
    const existing = await AdminUser.findByEmail(email);
    if (existing) throw new ApiError(409, 'Admin with this email already exists');

    const admin = await AdminUser.create({ email, password, fullName });
    await this._writeAudit(actingAdminId, 'create_admin', 'admin', admin.id, { email });
    return admin;
  }

  // ─── Stats ───────────────────────────────────────────────────────────────

  async getStats() {
    return DashboardService.getLatestSnapshots();
  }

  // ─── Users ───────────────────────────────────────────────────────────────

  async listUsers({ limit = 50, offset = 0, planId, status, search } = {}) {
    // Fetch subscriptions with pagination filters
    let query = supabase
      .from('user_subscriptions')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (planId) query = query.eq('plan_id', planId);
    if (status) query = query.eq('status', status);

    const { data: subs, error, count } = await query;
    if (error) throw error;

    // Fetch Supabase auth user emails for each subscription
    const rows = await Promise.all(
      (subs || []).map(async (sub) => {
        const profile = await this._getProfile(sub.user_id);
        return {
          userId: sub.user_id,
          email: profile?.email || null,
          fullName: profile?.full_name || null,
          planId: sub.plan_id,
          status: sub.status,
          creditsUsed: sub.credits_used,
          creditsTotal: sub.credits_total,
          creditsRemaining: sub.credits_total - sub.credits_used,
          periodStart: sub.period_start,
          periodEnd: sub.period_end,
          createdAt: sub.created_at,
        };
      }),
    );

    const filtered = search
      ? rows.filter(
          (r) =>
            r.email?.toLowerCase().includes(search.toLowerCase()) ||
            r.fullName?.toLowerCase().includes(search.toLowerCase()),
        )
      : rows;

    return { rows: filtered, count: count || 0 };
  }

  async getUserDetail(userId) {
    const sub = await UserSubscription.findByUserId(userId);
    if (!sub) throw new ApiError(404, 'User subscription not found');

    const profile = await this._getProfile(userId);
    const recentUsage = await UsageLog.listByUser(userId, { limit: 20 });

    return {
      userId,
      email: profile?.email || null,
      fullName: profile?.full_name || null,
      subscription: sub,
      recentUsage,
    };
  }

  async changePlan(userId, planId, actingAdminId) {
    const plan = await Plan.findById(planId);
    if (!plan) throw new ApiError(404, 'Plan not found');

    const oldSub = await UserSubscription.findByUserId(userId);
    const oldPlanId = oldSub?.planId || null;

    await UserSubscription.assignPlan(userId, planId, plan.creditsLimit);
    await this._writeAudit(actingAdminId, 'change_plan', 'user', userId, {
      old_plan: oldPlanId,
      new_plan: planId,
    });
  }

  async suspendUser(userId, reason, actingAdminId) {
    const sub = await UserSubscription.findByUserId(userId);
    if (!sub) throw new ApiError(404, 'User not found');

    await UserSubscription.updateStatus(userId, 'suspended');
    await this._writeAudit(actingAdminId, 'suspend_user', 'user', userId, { reason });
  }

  async unsuspendUser(userId, actingAdminId) {
    const sub = await UserSubscription.findByUserId(userId);
    if (!sub) throw new ApiError(404, 'User not found');

    const newStatus = sub.creditsUsed >= sub.creditsTotal ? 'quota_exceeded' : 'active';
    await UserSubscription.updateStatus(userId, newStatus);
    await this._writeAudit(actingAdminId, 'unsuspend_user', 'user', userId, {});
  }

  async resetCredits(userId, actingAdminId) {
    const { error } = await supabase
      .from('user_subscriptions')
      .update({ credits_used: 0, status: 'active', updated_at: new Date().toISOString() })
      .eq('user_id', userId);
    if (error) throw error;
    await this._writeAudit(actingAdminId, 'reset_credits', 'user', userId, {});
  }

  // ─── Usage & Audit ───────────────────────────────────────────────────────

  async getRecentUsage({ limit = 100, offset = 0 } = {}) {
    const { data, error, count } = await supabase
      .from('usage_logs')
      .select('*', { count: 'exact' })
      .order('executed_at', { ascending: false })
      .range(offset, offset + limit - 1);
    if (error) throw error;
    return { rows: (data || []).map(UsageLog._map), count: count || 0 };
  }

  async getAuditLog({ limit = 100, offset = 0 } = {}) {
    const { data, error, count } = await supabase
      .from('audit_logs')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);
    if (error) throw error;
    return { rows: data || [], count: count || 0 };
  }

  // ─── Private ─────────────────────────────────────────────────────────────

  async _getProfile(userId) {
    const { data: authData } = await supabase.auth.admin.getUserById(userId);
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('user_id', userId)
      .single();
    return {
      email: authData?.user?.email || null,
      full_name: profile?.full_name || null,
    };
  }

  async _writeAudit(adminId, action, targetType, targetId, payload) {
    await supabase.from('audit_logs').insert([{
      admin_id: adminId,
      action,
      target_type: targetType,
      target_id: targetId,
      payload,
    }]);
  }
}

module.exports = new AdminService();
