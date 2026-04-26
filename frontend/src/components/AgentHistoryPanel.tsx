import React from 'react';

export interface HistoryEntry {
  taskId: string;
  createdAt: string;
  outputCount: number;
  outputUnit: string;  // "flows", "scenarios", "scripts"
  sourceTaskId?: string;
  failed?: boolean;
}

interface AgentHistoryPanelProps {
  entries: HistoryEntry[];
  activeTaskId: string | null;
  loading?: boolean;
  onSelect: (taskId: string) => void;
  emptyText?: string;
}

export const AgentHistoryPanel: React.FC<AgentHistoryPanelProps> = ({
  entries,
  activeTaskId,
  loading,
  onSelect,
  emptyText = 'Chưa có lần chạy nào',
}) => {
  if (loading) {
    return (
      <div className="p-3 space-y-1.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-12 bg-surface-container-highest rounded-lg animate-pulse"
            style={{ animationDelay: `${i * 80}ms` }}
          />
        ))}
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="px-4 py-6 text-center opacity-40">
        <span className="material-symbols-outlined text-2xl text-on-surface-variant mb-1 block">history</span>
        <p className="text-[11px] text-on-surface-variant">{emptyText}</p>
      </div>
    );
  }

  return (
    <div className="p-2 space-y-1">
      {entries.map((entry) => {
        const isActive = entry.taskId === activeTaskId;
        const date = new Date(entry.createdAt);
        const dateLabel = date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
        const timeLabel = date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

        return (
          <button
            key={entry.taskId}
            onClick={() => onSelect(entry.taskId)}
            className={`w-full text-left rounded-lg px-3 py-2 transition-all ${
              isActive
                ? 'bg-primary/10 border border-primary/30'
                : 'hover:bg-surface-container-highest border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  entry.failed ? 'bg-error' : isActive ? 'bg-primary' : 'bg-outline-variant/50'
                }`}
              />
              <span className={`text-[11px] flex-1 font-mono truncate ${isActive ? 'text-primary font-semibold' : 'text-on-surface'}`}>
                {dateLabel} {timeLabel}
              </span>
              {isActive && (
                <span className="text-[9px] uppercase tracking-widest text-primary font-bold bg-primary/10 px-1.5 py-0.5 rounded shrink-0">
                  Active
                </span>
              )}
            </div>
            <div className="pl-3.5 mt-0.5">
              {entry.failed ? (
                <span className="text-[10px] text-error font-medium">Failed</span>
              ) : (
                <span className={`text-[10px] font-bold ${isActive ? 'text-primary/80' : 'text-on-surface-variant'}`}>
                  {entry.outputCount} {entry.outputUnit}
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
};
