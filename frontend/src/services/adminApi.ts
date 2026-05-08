import axios from 'axios';

const adminHttp = axios.create({ baseURL: '/api/v1/admin' });

adminHttp.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Auth ─────────────────────────────────────────────────────────────────

export async function adminLogin(email: string, password: string) {
  const { data } = await adminHttp.post('/auth/login', { email, password });
  return data as { token: string; admin: AdminProfile };
}

// ─── Stats ────────────────────────────────────────────────────────────────

export async function getAdminStats() {
  const { data } = await adminHttp.get('/stats');
  return data as Record<string, DashboardSnapshot>;
}

// ─── Users ────────────────────────────────────────────────────────────────

export async function listAdminUsers(params: {
  limit?: number;
  offset?: number;
  plan_id?: string;
  status?: string;
  search?: string;
}) {
  const { data } = await adminHttp.get('/users', { params });
  return data as { rows: AdminUserRow[]; count: number };
}

export async function getAdminUserDetail(userId: string) {
  const { data } = await adminHttp.get(`/users/${userId}`);
  return data as AdminUserDetail;
}

export async function changeUserPlan(userId: string, plan_id: string) {
  await adminHttp.post(`/users/${userId}/plan`, { plan_id });
}

export async function suspendUser(userId: string, reason?: string) {
  await adminHttp.post(`/users/${userId}/suspend`, { reason });
}

export async function unsuspendUser(userId: string) {
  await adminHttp.post(`/users/${userId}/unsuspend`);
}

export async function resetUserCredits(userId: string) {
  await adminHttp.post(`/users/${userId}/reset-credits`);
}

// ─── Usage & Audit ────────────────────────────────────────────────────────

export async function getAdminUsage(params?: { limit?: number; offset?: number }) {
  const { data } = await adminHttp.get('/usage', { params });
  return data as { rows: UsageLogRow[]; count: number };
}

export async function getAuditLog(params?: { limit?: number; offset?: number }) {
  const { data } = await adminHttp.get('/audit', { params });
  return data as { rows: AuditLogRow[]; count: number };
}

// ─── Types ────────────────────────────────────────────────────────────────

export interface AdminProfile {
  id: string;
  email: string;
  fullName: string | null;
}

export interface SnapshotData {
  total_users: number;
  active_users: number;
  quota_exceeded_users: number;
  suspended_users: number;
  users_by_plan: Record<string, number>;
  total_runs: number;
  successful_runs: number;
  failed_runs: number;
  total_credits: number;
  runs_by_agent: Record<string, number>;
}

export interface DashboardSnapshot {
  id: string;
  snapshot_at: string;
  time_window: string;
  data: SnapshotData;
}

export interface AdminUserRow {
  userId: string;
  email: string | null;
  fullName: string | null;
  planId: string;
  status: string;
  creditsUsed: number;
  creditsTotal: number;
  creditsRemaining: number;
  periodStart: string;
  periodEnd: string | null;
  createdAt: string;
}

export interface AdminUserDetail {
  userId: string;
  email: string | null;
  fullName: string | null;
  subscription: {
    planId: string;
    status: string;
    creditsUsed: number;
    creditsTotal: number;
    creditsRemaining: number;
    periodStart: string;
    periodEnd: string | null;
  };
  recentUsage: UsageLogRow[];
}

export interface UsageLogRow {
  id: string;
  userId: string;
  projectId: string | null;
  taskId: string | null;
  agentType: string;
  status: string;
  tokenInput: number;
  tokenOutput: number;
  tokenTotal: number;
  creditsCharged: number;
  executedAt: string;
}

export interface AuditLogRow {
  id: string;
  admin_id: string;
  action: string;
  target_type: string;
  target_id: string;
  payload: Record<string, unknown>;
  created_at: string;
}
