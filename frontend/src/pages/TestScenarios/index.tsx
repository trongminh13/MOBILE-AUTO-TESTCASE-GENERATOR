import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TopBar } from '@/components/layout/TopBar';
import * as api from '@/services/api';
import type { TestcaseItem } from '@/services/api';

// =============================================================================
// Types
// =============================================================================

interface ScenarioStep {
  id: string;
  action: string;
  expected_result: string;
}

interface ScenarioData {
  id: string;
  name: string;
  type: string;
  priority: string;
  preconditions: string[];
  steps: ScenarioStep[];
  test_data: Record<string, string>;
  expected_outcome: string;
  flow_name?: string;
  feature_name?: string;
}

interface FlowNode {
  flowName: string;
  count: number;
  happyCount: number;
  negativeCount: number;
  edgeCount: number;
}

interface FeatureGroup {
  featureName: string;
  flows: FlowNode[];
  totalCount: number;
}

type TypeFilter = 'all' | 'happy' | 'negative' | 'edge';

// =============================================================================
// Helpers
// =============================================================================

function getScenarioData(tc: TestcaseItem): ScenarioData | null {
  if (!tc.scenarioData) return null;
  const d = tc.scenarioData as Record<string, unknown>;
  return {
    id: String(d.id ?? tc.id),
    name: String(d.name ?? tc.flowName ?? ''),
    type: String(d.type ?? ''),
    priority: String(d.priority ?? ''),
    preconditions: Array.isArray(d.preconditions) ? (d.preconditions as string[]) : [],
    steps: Array.isArray(d.steps) ? (d.steps as ScenarioStep[]) : [],
    test_data: (d.test_data as Record<string, string>) ?? {},
    expected_outcome: String(d.expected_outcome ?? ''),
    flow_name: String(d.flow_name ?? tc.flowName ?? ''),
    feature_name: String(d.feature_name ?? tc.featureName ?? ''),
  };
}

function classifyType(type: string): 'happy' | 'negative' | 'edge' | 'other' {
  const t = type.toLowerCase();
  if (t === 'happy' || t === 'functional') return 'happy';
  if (t === 'negative' || t === 'error') return 'negative';
  if (t === 'edge' || t === 'boundary') return 'edge';
  return 'other';
}

function matchesTypeFilter(type: string, filter: TypeFilter): boolean {
  if (filter === 'all') return true;
  return classifyType(type) === filter;
}

/** Build Feature → Flow tree from testcases */
function buildTree(testcases: TestcaseItem[]): FeatureGroup[] {
  // feature → flow → scenarios[]
  const map = new Map<string, Map<string, TestcaseItem[]>>();

  for (const tc of testcases) {
    const sd = getScenarioData(tc);
    const featureName = sd?.feature_name || tc.featureName || 'Khác';
    const flowName = sd?.flow_name || tc.flowName || 'Unknown Flow';

    if (!map.has(featureName)) map.set(featureName, new Map());
    const flowMap = map.get(featureName)!;
    if (!flowMap.has(flowName)) flowMap.set(flowName, []);
    flowMap.get(flowName)!.push(tc);
  }

  return Array.from(map.entries()).map(([featureName, flowMap]) => {
    const flows: FlowNode[] = Array.from(flowMap.entries()).map(([flowName, tcs]) => {
      const types = tcs.map(tc => classifyType(String((tc.scenarioData as Record<string,unknown>)?.type ?? '')));
      return {
        flowName,
        count: tcs.length,
        happyCount: types.filter(t => t === 'happy').length,
        negativeCount: types.filter(t => t === 'negative').length,
        edgeCount: types.filter(t => t === 'edge').length,
      };
    });
    return {
      featureName,
      flows,
      totalCount: flows.reduce((s, f) => s + f.count, 0),
    };
  });
}

const TYPE_STYLES: Record<string, string> = {
  happy: 'bg-primary/10 text-primary border-primary/20',
  functional: 'bg-primary/10 text-primary border-primary/20',
  negative: 'bg-error-container text-on-error-container border-error/20',
  error: 'bg-error-container text-on-error-container border-error/20',
  edge: 'bg-tertiary-container text-on-tertiary-container border-tertiary/20',
  boundary: 'bg-tertiary-container text-on-tertiary-container border-tertiary/20',
};

function getTypeStyle(type: string) {
  return TYPE_STYLES[type.toLowerCase()] ?? 'bg-surface-container-highest text-on-surface-variant border-outline-variant/30';
}

const PRIORITY_STYLES: Record<string, string> = {
  high: 'text-error font-bold',
  medium: 'text-warning font-semibold',
  low: 'text-on-surface-variant',
};

function getPriorityStyle(priority: string) {
  return PRIORITY_STYLES[priority.toLowerCase()] ?? 'text-on-surface-variant';
}

// =============================================================================
// ScenarioRow
// =============================================================================

const ScenarioRow: React.FC<{ tc: TestcaseItem; idx: number; isLast: boolean }> = ({ tc, idx, isLast }) => {
  const [expanded, setExpanded] = useState(false);
  const sd = getScenarioData(tc);
  if (!sd) return null;

  return (
    <>
      <tr
        className={`hover:bg-surface-container-highest/60 transition-colors cursor-pointer select-none ${
          !isLast ? 'border-b border-outline-variant/10' : ''
        } ${expanded ? 'bg-surface-container-highest/40' : ''}`}
        onClick={() => setExpanded(v => !v)}
      >
        <td className="px-4 py-3 align-middle w-[5%]">
          <span className="text-[10px] text-on-surface-variant font-mono">{idx + 1}</span>
        </td>
        <td className="px-4 py-3 align-middle w-[13%]">
          <span className="font-mono text-[11px] font-bold text-on-surface">{sd.id}</span>
        </td>
        <td className="px-4 py-3 align-middle w-[32%]">
          <span className="text-[12px] font-semibold text-on-surface">{sd.name}</span>
        </td>
        <td className="px-4 py-3 align-middle w-[10%]">
          <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${getTypeStyle(sd.type)}`}>
            {sd.type}
          </span>
        </td>
        <td className="px-4 py-3 align-middle w-[10%]">
          <span className={`text-[11px] uppercase font-bold tracking-wide ${getPriorityStyle(sd.priority)}`}>
            {sd.priority}
          </span>
        </td>
        <td className="px-4 py-3 align-middle w-[8%]">
          <span className="text-[11px] text-on-surface-variant font-mono">{sd.steps.length}</span>
        </td>
        <td className="px-4 py-3 align-middle w-[5%]">
          <span
            className="material-symbols-outlined text-[14px] text-on-surface-variant transition-transform duration-200"
            style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0)' }}
          >expand_more</span>
        </td>
      </tr>

      {expanded && (
        <tr className="bg-surface-container-highest/30 border-b border-outline-variant/20">
          <td colSpan={7} className="px-6 py-4">
            <div className="grid grid-cols-1 gap-4">
              {sd.preconditions.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">Điều kiện tiên quyết</p>
                  <ul className="space-y-1">
                    {sd.preconditions.map((p, i) => (
                      <li key={i} className="flex items-start gap-2 text-[11px] text-on-surface">
                        <span className="material-symbols-outlined text-[12px] text-tertiary mt-0.5 shrink-0">check_small</span>
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {sd.steps.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">Các bước thực hiện</p>
                  <div className="space-y-2">
                    {sd.steps.map((step, i) => (
                      <div key={i} className="flex gap-3 bg-surface-container-low rounded-lg px-3 py-2 border border-outline-variant/10">
                        <span className="w-5 h-5 flex items-center justify-center rounded-full bg-secondary/10 text-secondary text-[9px] font-bold shrink-0 mt-0.5">{i + 1}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] text-on-surface font-medium">{step.action}</p>
                          <p className="text-[10px] text-primary mt-1 flex items-center gap-1">
                            <span className="material-symbols-outlined text-[11px]">arrow_forward</span>
                            {step.expected_result}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {sd.expected_outcome && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1">Kết quả mong đợi</p>
                  <p className="text-[11px] text-on-surface bg-primary/5 border border-primary/20 rounded-lg px-3 py-2">{sd.expected_outcome}</p>
                </div>
              )}
              {Object.keys(sd.test_data).length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">Test Data</p>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(sd.test_data).map(([k, v]) => (
                      <span key={k} className="text-[10px] font-mono bg-surface-container-highest px-2 py-1 rounded border border-outline-variant/20">
                        <span className="text-on-surface-variant">{k}:</span>{' '}
                        <span className="text-on-surface font-bold">{v}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
};

// =============================================================================
// Main Component
// =============================================================================

export const TestScenarios: React.FC = () => {
  const [sourceTaskId, setSourceTaskId] = useState<string | null>(null);
  const [agent2TaskId, setAgent2TaskId] = useState<string | null>(null);
  const [testcases, setTestcases] = useState<TestcaseItem[]>([]);

  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);
  const [sseLogs, setSseLogs] = useState<string[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const sseCtrl = useRef<AbortController | null>(null);

  // Tree navigation
  const [expandedFeatures, setExpandedFeatures] = useState<Set<string>>(new Set());
  const [selectedFlow, setSelectedFlow] = useState<string | null>(null);
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');

  // ============================================================
  // Elapsed timer
  // ============================================================
  useEffect(() => {
    if (!running || !startTime) { setElapsed(0); return; }
    const interval = setInterval(() => setElapsed(Math.floor((Date.now() - startTime) / 1000)), 1000);
    return () => clearInterval(interval);
  }, [running, startTime]);

  // ============================================================
  // Load sessions on mount
  // ============================================================
  useEffect(() => {
    loadSessions();
    return () => { sseCtrl.current?.abort(); };
  }, []);

  const loadSessions = async () => {
    try {
      const s1 = await api.getSessionState('flow_analysis');
      if (s1?.taskId) setSourceTaskId(s1.taskId);
    } catch { /* no session */ }

    try {
      const s2 = await api.getSessionState('test_scenarios');
      if (s2?.taskId) {
        setAgent2TaskId(s2.taskId);
        const task = await api.getTaskStatus(s2.taskId);
        if (task?.testcases?.length) {
          setTestcases(task.testcases);
        }
      }
    } catch { /* no session */ }
  };

  // ============================================================
  // Derived data
  // ============================================================
  const tree = useMemo(() => buildTree(testcases), [testcases]);

  // Auto-expand all features when tree loads
  useEffect(() => {
    if (tree.length > 0) {
      setExpandedFeatures(new Set(tree.map(g => g.featureName)));
      // Auto-select first flow
      if (!selectedFlow && tree[0]?.flows[0]) {
        setSelectedFeature(tree[0].featureName);
        setSelectedFlow(tree[0].flows[0].flowName);
      }
    }
  }, [tree.length]);

  const filteredTestcases = useMemo(() => {
    let list = testcases;
    if (selectedFlow) {
      list = list.filter(tc => {
        const sd = getScenarioData(tc);
        return (sd?.flow_name || tc.flowName) === selectedFlow;
      });
    }
    if (typeFilter !== 'all') {
      list = list.filter(tc => {
        const type = String((tc.scenarioData as Record<string,unknown>)?.type ?? '');
        return matchesTypeFilter(type, typeFilter);
      });
    }
    return list;
  }, [testcases, selectedFlow, typeFilter]);

  const typeCounts = useMemo(() => {
    const source = selectedFlow
      ? testcases.filter(tc => (getScenarioData(tc)?.flow_name || tc.flowName) === selectedFlow)
      : testcases;
    const c = { happy: 0, negative: 0, edge: 0, other: 0 };
    for (const tc of source) {
      const cls = classifyType(String((tc.scenarioData as Record<string,unknown>)?.type ?? ''));
      c[cls]++;
    }
    return c;
  }, [testcases, selectedFlow]);

  // ============================================================
  // Run Agent 2
  // ============================================================
  const handleRunAgent2 = useCallback(async () => {
    if (!sourceTaskId) { setRunError('Cần chạy Agent 1 trước.'); return; }
    sseCtrl.current?.abort();
    setRunning(true);
    setRunError(null);
    setSseLogs([]);
    setTestcases([]);
    setSelectedFlow(null);
    setStartTime(Date.now());

    try {
      const res = await api.generateTestcases({ task_id: sourceTaskId });
      const newTaskId = res.task_id;
      setAgent2TaskId(newTaskId);

      await api.saveSessionState('test_scenarios', {
        selectedDocIds: [],
        taskId: newTaskId,
        metadata: { sourceTaskId, lastRunAt: new Date().toISOString() },
      }).catch(() => {});

      sseCtrl.current = api.subscribeTaskSSE(newTaskId, {
        onProgress: (event) => {
          const log = String(event.data.log ?? event.data.step ?? event.data.status ?? '').trim();
          if (log) setSseLogs(prev => [...prev.slice(-100), log]);
        },
        onCompleted: async () => {
          setRunning(false);
          try {
            const task = await api.getTaskStatus(newTaskId);
            if (task?.testcases?.length) setTestcases(task.testcases);
          } catch { /* silent */ }
        },
        onError: (event) => {
          setRunning(false);
          setRunError(event.data.message || 'Agent 2 thất bại');
        },
      });
    } catch (e) {
      setRunning(false);
      setRunError(e instanceof Error ? e.message : 'Không thể chạy Agent 2');
    }
  }, [sourceTaskId]);

  // ============================================================
  // Tree helpers
  // ============================================================
  const toggleFeature = (name: string) =>
    setExpandedFeatures(prev => {
      const next = new Set(prev);
      next.has(name) ? next.delete(name) : next.add(name);
      return next;
    });

  const handleSelectFlow = (featureName: string, flowName: string) => {
    setSelectedFeature(featureName);
    setSelectedFlow(flowName);
    setTypeFilter('all');
  };

  // ============================================================
  // Render: Left panel sections
  // ============================================================
  const renderRunSection = () => {
    if (running) {
      return (
        <div className="px-4 py-4 border-b border-outline-variant/20 shrink-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-secondary text-base animate-spin">progress_activity</span>
            <span className="text-xs font-bold text-secondary">Agent 2 đang chạy...</span>
            <span className="ml-auto text-[10px] font-mono text-on-surface-variant">{elapsed}s</span>
          </div>
          <div className="h-1 bg-surface-container-highest rounded-full overflow-hidden mb-2">
            <div className="h-full bg-gradient-to-r from-secondary to-tertiary rounded-full animate-pulse" style={{ width: '60%' }} />
          </div>
          {sseLogs.length > 0 && (
            <details className="group">
              <summary className="cursor-pointer text-[10px] text-on-surface-variant hover:text-on-surface text-center">
                <span className="group-open:hidden">Show logs ▸</span>
                <span className="hidden group-open:inline">Hide logs ▾</span>
              </summary>
              <div className="mt-2 bg-[#1E1E1E] rounded-lg p-2 font-mono text-[9px] text-primary-fixed-dim/80 max-h-24 overflow-y-auto">
                {sseLogs.slice(-15).map((log, i) => <div key={i} className="mb-0.5 truncate">{log}</div>)}
              </div>
            </details>
          )}
        </div>
      );
    }
    return (
      <div className="px-4 py-3 border-b border-outline-variant/20 shrink-0">
        {testcases.length > 0 && (
          <div className="flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-primary text-sm">check_circle</span>
            <span className="text-xs font-bold text-primary">{testcases.length} scenarios</span>
          </div>
        )}
        {!sourceTaskId && (
          <p className="text-[10px] text-warning flex items-center gap-1 mb-2">
            <span className="material-symbols-outlined text-[12px]">warning</span>
            Chưa có kết quả Agent 1
          </p>
        )}
        <button
          onClick={handleRunAgent2}
          disabled={!sourceTaskId}
          className={`w-full py-2.5 rounded-xl font-headline font-bold text-xs flex items-center justify-center gap-2 transition-all
            ${testcases.length > 0
              ? 'bg-surface-container-highest hover:bg-surface-dim border border-outline-variant/30 text-on-surface'
              : 'bg-gradient-to-br from-secondary to-secondary-container text-white shadow-lg shadow-secondary/20 hover:scale-[1.02] active:scale-[0.98]'}
            disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100`}
        >
          <span className="material-symbols-outlined text-sm">{testcases.length > 0 ? 'refresh' : 'smart_toy'}</span>
          {testcases.length > 0 ? 'Chạy lại Agent 2' : 'Chạy Agent 2'}
        </button>
        {runError && <p className="text-[10px] text-error mt-2 leading-tight">{runError}</p>}
      </div>
    );
  };

  const renderTree = () => {
    if (testcases.length === 0) return null;
    return (
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="p-3 space-y-1">
          {tree.map(group => {
            const isExpanded = expandedFeatures.has(group.featureName);
            return (
              <div key={group.featureName}>
                {/* Feature node */}
                <button
                  onClick={() => toggleFeature(group.featureName)}
                  className="flex items-center w-full text-left py-2 px-2 rounded-lg text-xs font-bold text-on-surface hover:bg-surface-container-highest transition-all gap-1.5 group"
                >
                  <span
                    className="material-symbols-outlined text-[14px] text-on-surface-variant transition-transform duration-150 shrink-0"
                    style={{ transform: isExpanded ? 'rotate(90deg)' : 'rotate(0)' }}
                  >chevron_right</span>
                  <span className="material-symbols-outlined text-[14px] text-primary shrink-0">folder_open</span>
                  <span className="flex-1 truncate leading-tight">{group.featureName}</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-surface-container-highest text-on-surface-variant font-mono shrink-0">
                    {group.totalCount}
                  </span>
                </button>

                {/* Flow nodes */}
                {isExpanded && (
                  <div className="ml-4 mt-0.5 space-y-0.5 border-l-2 border-outline-variant/20 pl-2">
                    {group.flows.map(flow => {
                      const isActive = selectedFlow === flow.flowName;
                      return (
                        <button
                          key={flow.flowName}
                          onClick={() => handleSelectFlow(group.featureName, flow.flowName)}
                          className={`flex items-center w-full text-left py-1.5 px-2 rounded-lg text-[11px] font-medium transition-all gap-1.5
                            ${isActive
                              ? 'bg-secondary/10 text-secondary font-bold'
                              : 'text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface'}`}
                        >
                          <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${isActive ? 'bg-secondary' : 'bg-outline-variant/50'}`} />
                          <span className="flex-1 truncate leading-tight">{flow.flowName}</span>
                          <div className="flex items-center gap-0.5 shrink-0">
                            {flow.happyCount > 0 && (
                              <span className="text-[8px] px-1 py-0.5 rounded bg-primary/10 text-primary font-bold">H{flow.happyCount}</span>
                            )}
                            {flow.negativeCount > 0 && (
                              <span className="text-[8px] px-1 py-0.5 rounded bg-error/10 text-error font-bold">N{flow.negativeCount}</span>
                            )}
                            {flow.edgeCount > 0 && (
                              <span className="text-[8px] px-1 py-0.5 rounded bg-tertiary/10 text-tertiary font-bold">E{flow.edgeCount}</span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // ============================================================
  // Render: Right panel
  // ============================================================
  const renderRightContent = () => {
    if (running) {
      return (
        <div className="h-full flex flex-col items-center justify-center">
          <span className="material-symbols-outlined text-5xl mb-4 animate-spin text-secondary">progress_activity</span>
          <p className="text-sm font-bold text-on-surface mb-1">Agent 2 đang tạo test scenarios...</p>
          <p className="text-xs text-on-surface-variant">Xử lý từng luồng người dùng, vui lòng đợi.</p>
          <div className="mt-4 flex items-center gap-6">
            <div className="flex flex-col items-center">
              <span className="text-2xl font-bold text-secondary font-mono">{elapsed}s</span>
              <span className="text-[10px] text-on-surface-variant uppercase tracking-wider">elapsed</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-2xl font-bold text-tertiary font-mono">{sseLogs.length}</span>
              <span className="text-[10px] text-on-surface-variant uppercase tracking-wider">events</span>
            </div>
          </div>
        </div>
      );
    }

    if (runError && testcases.length === 0) {
      return (
        <div className="h-full flex flex-col items-center justify-center">
          <span className="material-symbols-outlined text-5xl mb-3 text-error">smart_toy_off</span>
          <p className="text-sm font-bold text-error mb-1">Agent 2 thất bại</p>
          <p className="text-xs text-on-surface-variant text-center max-w-sm mb-4">{runError}</p>
          <button onClick={handleRunAgent2} disabled={!sourceTaskId}
            className="px-4 py-2 bg-secondary text-white rounded-lg font-bold text-xs hover:opacity-90 flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">refresh</span> Thử lại
          </button>
        </div>
      );
    }

    if (testcases.length === 0) {
      return (
        <div className="h-full flex flex-col items-center justify-center opacity-40">
          <span className="material-symbols-outlined text-6xl mb-4">checklist</span>
          <p className="text-sm font-medium text-center">
            {sourceTaskId ? 'Bấm "Chạy Agent 2" để tạo test scenarios.' : 'Cần chạy Agent 1 trước.'}
          </p>
        </div>
      );
    }

    if (!selectedFlow) {
      return (
        <div className="h-full flex flex-col items-center justify-center opacity-40">
          <span className="material-symbols-outlined text-5xl mb-3">account_tree</span>
          <p className="text-sm font-medium">Chọn một flow từ cây bên trái để xem scenarios.</p>
        </div>
      );
    }

    if (filteredTestcases.length === 0) {
      return (
        <div className="h-full flex flex-col items-center justify-center opacity-40">
          <span className="material-symbols-outlined text-4xl mb-3">filter_list_off</span>
          <p className="text-sm font-medium">Không có scenario nào thuộc loại này.</p>
        </div>
      );
    }

    return (
      <div className="w-full border border-outline-variant/20 rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-container-low border-b border-outline-variant/20">
            <tr>
              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant w-[5%]">#</th>
              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant w-[13%]">ID</th>
              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant w-[32%]">Scenario Name</th>
              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant w-[10%]">Type</th>
              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant w-[10%]">Priority</th>
              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant w-[8%]">Steps</th>
              <th className="px-4 py-3 w-[5%]"></th>
            </tr>
          </thead>
          <tbody>
            {filteredTestcases.map((tc, idx) => (
              <ScenarioRow key={tc.id} tc={tc} idx={idx} isLast={idx === filteredTestcases.length - 1} />
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // ============================================================
  // Header status
  // ============================================================
  const renderStatusBadge = () => {
    if (running) return (
      <div className="flex items-center gap-2 px-3 py-1.5 bg-secondary/10 text-secondary rounded-full text-[10px] font-bold uppercase tracking-widest">
        <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />Đang xử lý
      </div>
    );
    if (testcases.length > 0) return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary rounded-full text-[10px] font-bold uppercase tracking-widest">
          <span className="material-symbols-outlined text-sm">check_circle</span>
          {testcases.length} scenarios · {tree.length} features
        </div>
      </div>
    );
    return null;
  };

  // ============================================================
  // Right panel header
  // ============================================================
  const currentFlow = selectedFlow
    ? tree.flatMap(g => g.flows).find(f => f.flowName === selectedFlow)
    : null;

  const TYPE_TABS: { key: TypeFilter; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: (currentFlow?.count ?? testcases.length) },
    { key: 'happy', label: 'Happy', count: typeCounts.happy },
    { key: 'negative', label: 'Negative', count: typeCounts.negative },
    { key: 'edge', label: 'Edge', count: typeCounts.edge },
  ];

  // ============================================================
  // Main render
  // ============================================================
  return (
    <>
      <TopBar userName="Agent 2 System" userRole="QA Logic Architect" />

      <div className="pt-20 px-6 pb-6 h-screen flex flex-col overflow-hidden">
        {/* Header */}
        <div className="mb-6 flex justify-between items-end shrink-0">
          <div>
            <h1 className="text-2xl font-extrabold text-on-surface font-headline tracking-tight mb-1">
              Test Scenarios Design
            </h1>
            <p className="text-sm text-on-surface-variant">
              Agent 2: Tạo QA test cases (Happy, Negative, Edge) từ User Flows.
            </p>
          </div>
          {renderStatusBadge()}
        </div>

        <div className="flex-1 flex gap-6 overflow-hidden min-h-0">

          {/* ── Left Panel (28%) ── */}
          <div className="w-[28%] flex flex-col bg-surface-container-lowest rounded-xl border border-outline-variant/20 shadow-sm overflow-hidden shrink-0">
            <div className="px-4 py-3 bg-surface-container-low border-b border-outline-variant/20 shrink-0">
              <span className="text-xs font-bold font-headline uppercase tracking-wide text-on-surface">
                {testcases.length > 0 ? 'Feature / Flow Tree' : 'Control Panel'}
              </span>
            </div>
            <div className="flex flex-col flex-1 overflow-hidden">
              {renderRunSection()}
              {renderTree()}
            </div>
          </div>

          {/* ── Right Panel (72%) ── */}
          <div className="w-[72%] flex flex-col bg-surface-container-lowest rounded-xl border border-outline-variant/20 shadow-sm overflow-hidden min-h-0">

            {/* Panel header */}
            <div className="px-6 py-3 bg-surface-container-low border-b border-outline-variant/20 flex items-center justify-between shrink-0 gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-secondary text-xl shrink-0">checklist</span>
                <div className="min-w-0">
                  {selectedFlow ? (
                    <>
                      <p className="text-[10px] text-on-surface-variant uppercase tracking-widest font-bold truncate">
                        {selectedFeature}
                      </p>
                      <p className="text-sm font-bold font-headline text-on-surface leading-tight truncate">{selectedFlow}</p>
                    </>
                  ) : (
                    <p className="text-sm font-bold font-headline text-on-surface">Scenario Board</p>
                  )}
                </div>
              </div>

              {/* Type filter tabs */}
              {testcases.length > 0 && selectedFlow && (
                <div className="flex items-center gap-1 shrink-0">
                  {TYPE_TABS.map(tab => (
                    <button
                      key={tab.key}
                      onClick={() => setTypeFilter(tab.key)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1
                        ${typeFilter === tab.key
                          ? 'bg-secondary text-white shadow-sm'
                          : 'bg-surface-container-highest text-on-surface-variant hover:bg-surface-dim'}`}
                    >
                      {tab.label}
                      <span className={`text-[9px] font-mono ${typeFilter === tab.key ? 'text-white/80' : 'text-on-surface-variant'}`}>
                        {tab.count}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Panel content */}
            <div className="flex-1 overflow-y-auto p-6 bg-surface-container-lowest custom-scrollbar">
              {renderRightContent()}
            </div>
          </div>

        </div>
      </div>
    </>
  );
};
