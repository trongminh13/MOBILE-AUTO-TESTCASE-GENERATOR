import React, { useEffect, useState } from 'react';
import { getAdminStats, type DashboardSnapshot } from '@/services/adminApi';

const WINDOWS = ['1d', '7d', '30d'] as const;

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    </div>
  );
}

export function AdminDashboard() {
  const [snapshots, setSnapshots] = useState<Record<string, DashboardSnapshot>>({});
  const [window, setWindow] = useState<'1d' | '7d' | '30d'>('7d');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminStats()
      .then(setSnapshots)
      .finally(() => setLoading(false));
  }, []);

  const snap = snapshots[window];
  const d = snap?.data;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">Dashboard</h2>
        <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
          {WINDOWS.map((w) => (
            <button
              key={w}
              onClick={() => setWindow(w)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                window === w ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      {loading && <p className="text-sm text-slate-400">Loading...</p>}

      {!loading && !d && (
        <p className="text-sm text-slate-400">No snapshot data yet. Check back after the hourly batch job runs.</p>
      )}

      {d && (
        <>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Users</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <StatCard label="Total users" value={d.total_users} />
              <StatCard label="Active users" value={d.active_users} sub={`in last ${window}`} />
              <StatCard label="Quota exceeded" value={d.quota_exceeded_users} />
              <StatCard label="Suspended" value={d.suspended_users} />
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Users by plan</p>
            <div className="flex gap-3">
              {Object.entries(d.users_by_plan).map(([plan, count]) => (
                <div key={plan} className="bg-white rounded-xl border border-slate-200 px-5 py-3 text-center">
                  <p className="text-xs text-slate-500 capitalize">{plan}</p>
                  <p className="text-xl font-bold text-slate-800">{count}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Agent runs — {window}
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <StatCard label="Total runs" value={d.total_runs} />
              <StatCard label="Successful" value={d.successful_runs} />
              <StatCard label="Failed" value={d.failed_runs} />
              <StatCard label="Credits used" value={d.total_credits} />
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Runs by agent</p>
            <div className="flex gap-3">
              {Object.entries(d.runs_by_agent).map(([agent, count]) => (
                <div key={agent} className="bg-white rounded-xl border border-slate-200 px-5 py-3 text-center">
                  <p className="text-xs text-slate-500">{agent}</p>
                  <p className="text-xl font-bold text-slate-800">{count}</p>
                </div>
              ))}
            </div>
          </div>

          {snap && (
            <p className="text-xs text-slate-400">
              Snapshot at: {new Date(snap.snapshot_at).toLocaleString()}
            </p>
          )}
        </>
      )}
    </div>
  );
}
