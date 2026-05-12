import React, { useCallback, useEffect, useState } from 'react';
import {
  listAdminUsers,
  getAdminUserDetail,
  changeUserPlan,
  suspendUser,
  unsuspendUser,
  resetUserCredits,
  type AdminUserRow,
  type AdminUserDetail,
} from '@/services/adminApi';
import { PaginationBar } from './PaginationBar';

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-green-100 text-green-700',
  quota_exceeded: 'bg-amber-100 text-amber-700',
  suspended: 'bg-red-100 text-red-700',
  expired: 'bg-slate-100 text-slate-500',
};

const PLANS = ['free', 'pro'];
const USER_LIMIT = 20;
const USAGE_LIMIT = 10;

function UserDrawer({
  userId,
  onClose,
  onRefresh,
}: {
  userId: string;
  onClose: () => void;
  onRefresh: () => void;
}) {
  const [detail, setDetail] = useState<AdminUserDetail | null>(null);
  const [busy, setBusy] = useState(false);
  const [usageOffset, setUsageOffset] = useState(0);

  const load = useCallback(async () => {
    const result = await getAdminUserDetail(userId, {
      usageLimit: USAGE_LIMIT,
      usageOffset,
    });

    if (result.recentUsage.rows.length === 0 && result.recentUsage.count > 0 && usageOffset > 0) {
      setUsageOffset((offset) => Math.max(0, offset - USAGE_LIMIT));
      return;
    }

    setDetail(result);
  }, [usageOffset, userId]);

  useEffect(() => { load(); }, [load]);

  const act = async (fn: () => Promise<void>) => {
    setBusy(true);
    try { await fn(); await load(); onRefresh(); } finally { setBusy(false); }
  };

  if (!detail) {
    return (
      <div className="fixed inset-0 bg-black/30 flex justify-end z-50" onClick={onClose}>
        <div className="bg-white w-full max-w-md h-full p-6" onClick={(e) => e.stopPropagation()}>
          <p className="text-sm text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  const sub = detail.subscription;
  const isSuspended = sub.status === 'suspended';

  return (
    <div className="fixed inset-0 bg-black/30 flex justify-end z-50" onClick={onClose}>
      <div
        className="bg-white w-full max-w-md h-full flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <div>
            <p className="font-semibold text-slate-800 text-sm">{detail.email || detail.userId}</p>
            {detail.fullName && <p className="text-xs text-slate-400">{detail.fullName}</p>}
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl">✕</button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Subscription */}
          <div className="bg-slate-50 rounded-xl p-4 space-y-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Subscription</p>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Plan</span>
              <span className="font-medium capitalize">{sub.planId}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Status</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[sub.status] || ''}`}>
                {sub.status}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Credits</span>
              <span className="font-medium">{sub.creditsUsed} / {sub.creditsTotal}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</p>

            <div className="flex gap-2">
              {PLANS.map((p) => (
                <button
                  key={p}
                  disabled={busy || sub.planId === p}
                  onClick={() => act(() => changeUserPlan(detail.userId, p))}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-medium border transition-colors
                    ${sub.planId === p
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    } disabled:opacity-50`}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>

            <button
              disabled={busy}
              onClick={() => act(() => resetUserCredits(detail.userId))}
              className="w-full py-1.5 rounded-lg text-xs font-medium border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Reset credits to 0
            </button>

            {isSuspended ? (
              <button
                disabled={busy}
                onClick={() => act(() => unsuspendUser(detail.userId))}
                className="w-full py-1.5 rounded-lg text-xs font-medium bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
              >
                Unsuspend
              </button>
            ) : (
              <button
                disabled={busy}
                onClick={() => act(() => suspendUser(detail.userId))}
                className="w-full py-1.5 rounded-lg text-xs font-medium bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
              >
                Suspend
              </button>
            )}
          </div>

          {/* Recent usage */}
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Recent Usage</p>
            {detail.recentUsage.rows.length === 0 ? (
              <p className="text-xs text-slate-400">No usage yet.</p>
            ) : (
              <div className="space-y-1">
                {detail.recentUsage.rows.map((u) => (
                  <div key={u.id} className="flex justify-between text-xs text-slate-600 py-1 border-b border-slate-50">
                    <span>{u.agentType}</span>
                    <span className={u.status === 'completed' ? 'text-green-600' : 'text-red-500'}>{u.status}</span>
                    <span>{u.creditsCharged} cr</span>
                    <span className="text-slate-400">{new Date(u.executedAt).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            )}
            {detail.recentUsage.count > detail.recentUsage.limit && (
              <PaginationBar
                className="mt-3"
                count={detail.recentUsage.count}
                limit={detail.recentUsage.limit}
                offset={detail.recentUsage.offset}
                onPrev={() => setUsageOffset((offset) => Math.max(0, offset - USAGE_LIMIT))}
                onNext={() => setUsageOffset((offset) => offset + USAGE_LIMIT)}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminUsers() {
  const [rows, setRows] = useState<AdminUserRow[]>([]);
  const [count, setCount] = useState(0);
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const limit = USER_LIMIT;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await listAdminUsers({
        limit,
        offset,
        plan_id: planFilter || undefined,
        status: statusFilter || undefined,
        search: search || undefined,
      });
      setRows(result.rows);
      setCount(result.count);
    } finally {
      setLoading(false);
    }
  }, [offset, planFilter, statusFilter, search]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">Users <span className="text-slate-400 font-normal text-sm">({count})</span></h2>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <input
          type="text"
          placeholder="Search email or name..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setOffset(0); }}
          className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm w-60 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={planFilter}
          onChange={(e) => { setPlanFilter(e.target.value); setOffset(0); }}
          className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none"
        >
          <option value="">All plans</option>
          <option value="free">Free</option>
          <option value="pro">Pro</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setOffset(0); }}
          className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="quota_exceeded">Quota exceeded</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3">User</th>
              <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3">Plan</th>
              <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3">Status</th>
              <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3">Credits</th>
              <th className="text-left text-xs font-semibold text-slate-500 px-4 py-3">Joined</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={5} className="text-center text-slate-400 text-xs py-8">Loading...</td></tr>
            )}
            {!loading && rows.length === 0 && (
              <tr><td colSpan={5} className="text-center text-slate-400 text-xs py-8">No users found.</td></tr>
            )}
            {rows.map((r) => (
              <tr
                key={r.userId}
                onClick={() => setSelectedUserId(r.userId)}
                className="border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors"
              >
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-800">{r.email || '—'}</p>
                  {r.fullName && <p className="text-xs text-slate-400">{r.fullName}</p>}
                </td>
                <td className="px-4 py-3 capitalize text-slate-600">{r.planId}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[r.status] || ''}`}>
                    {r.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {r.creditsUsed}/{r.creditsTotal}
                </td>
                <td className="px-4 py-3 text-slate-400 text-xs">
                  {new Date(r.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <PaginationBar
        count={count}
        limit={limit}
        offset={offset}
        onPrev={() => setOffset((o) => Math.max(0, o - limit))}
        onNext={() => setOffset((o) => o + limit)}
      />

      {selectedUserId && (
        <UserDrawer
          userId={selectedUserId}
          onClose={() => setSelectedUserId(null)}
          onRefresh={load}
        />
      )}
    </div>
  );
}
