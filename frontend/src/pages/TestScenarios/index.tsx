import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as api from '@/services/api';
import type { TestcaseItem } from '@/services/api';
import { useAppStore } from '@/store';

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

interface FlowSection {
  flowName: string;
  featureName: string;
  sourcePath?: string;
  stepCount?: number;
}

type InputDiffStatus = 'missing_input' | 'no_snapshot' | 'up_to_date' | 'changed';

interface InputDiffResult {
  status: InputDiffStatus;
  added: string[];
  removed: string[];
}

interface InputManifest {
  sourceTaskId: string;
  capturedAt: string;
  flowCount: number;
  featureCount: number;
  flowKeys: string[];
  signature: string;
  flows: FlowSection[];
}

interface SourceTaskOption {
  taskId: string;
  updatedAt: string;
  flowCount: number;
  featureCount: number;
}

// =============================================================================
// Helpers
// =============================================================================

export function getScenarioData(tc: TestcaseItem): ScenarioData | null {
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

export function classifyType(type: string): 'happy' | 'negative' | 'edge' | 'other' {
  const t = type.toLowerCase();
  if (t === 'happy' || t === 'functional') return 'happy';
  if (t === 'negative' || t === 'error') return 'negative';
  if (t === 'edge' || t === 'boundary') return 'edge';
  return 'other';
}

export function matchesTypeFilter(type: string, filter: TypeFilter): boolean {
  if (filter === 'all') return true;
  return classifyType(type) === filter;
}

export function toFlowKey(flow: FlowSection): string {
  return `${flow.featureName}|${flow.flowName}|${flow.stepCount ?? 0}`;
}

export function buildInputSignature(flowKeys: string[]): string {
  return flowKeys.slice().sort().join('||');
}

export function computeInputDiff(
  current: InputManifest | null,
  previousSignature: string | null,
  previousFlowKeys: string[],
): InputDiffResult {
  if (!current) return { status: 'missing_input', added: [], removed: [] };
  if (!previousSignature) return { status: 'no_snapshot', added: [], removed: [] };
  if (current.signature === previousSignature)
    return { status: 'up_to_date', added: [], removed: [] };

  const prev = new Set(previousFlowKeys);
  const curr = new Set(current.flowKeys);
  const added = current.flowKeys.filter((k) => !prev.has(k));
  const removed = previousFlowKeys.filter((k) => !curr.has(k));
  return { status: 'changed', added, removed };
}

export function formatDiffKey(key: string): string {
  const [featureName, flowName] = key.split('|');
  return `${featureName} > ${flowName}`;
}

/** Build Feature → Flow tree from testcases */
export function buildTree(testcases: TestcaseItem[]): FeatureGroup[] {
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
      const types = tcs.map((tc) =>
        classifyType(String((tc.scenarioData as Record<string, unknown>)?.type ?? '')),
      );
      return {
        flowName,
        count: tcs.length,
        happyCount: types.filter((t) => t === 'happy').length,
        negativeCount: types.filter((t) => t === 'negative').length,
        edgeCount: types.filter((t) => t === 'edge').length,
      };
    });
    return {
      featureName,
      flows,
      totalCount: flows.reduce((s, f) => s + f.count, 0),
    };
  });
}

// =============================================================================
// Progressive reveal helpers
// =============================================================================

const SkeletonRows: React.FC<{ count?: number }> = ({ count = 3 }) => (
  <div className="space-y-2 px-4 py-3">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="h-8 bg-surface-container-highest rounded animate-pulse"
        style={{ animationDelay: `${i * 80}ms` }}
      />
    ))}
  </div>
);

const FlowSectionCard: React.FC<{
  flowName: string;
  featureName: string;
  status: 'pending' | 'loading' | 'done';
  testcases: TestcaseItem[];
  newTcIds: Set<string>;
}> = ({ flowName, featureName, status, testcases, newTcIds }) => {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    if (status === 'loading' || status === 'done') {
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }
  }, [status]);

  if (status === 'pending') {
    return (
      <div className="rounded-xl border border-outline-variant/10 overflow-hidden opacity-25">
        <div className="px-4 py-3 bg-surface-container-low flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-outline-variant/40 shrink-0" />
          <span className="text-[11px] text-on-surface-variant truncate">{flowName}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(8px)',
        transition: 'opacity 220ms ease-out, transform 220ms ease-out',
      }}
      className="rounded-xl border border-outline-variant/20 overflow-hidden shadow-sm"
    >
      {/* Section header */}
      <div className="px-4 py-3 bg-surface-container-low border-b border-outline-variant/10 flex items-center gap-3">
        {status === 'loading' ? (
          <span className="w-2.5 h-2.5 rounded-full bg-secondary animate-pulse shrink-0" />
        ) : (
          <span className="material-symbols-outlined text-[14px] text-primary shrink-0">
            check_circle
          </span>
        )}
        <div className="flex-1 min-w-0">
          {featureName && (
            <p className="text-[9px] text-on-surface-variant uppercase tracking-widest truncate">
              {featureName}
            </p>
          )}
          <p className="text-[12px] font-bold font-headline text-on-surface truncate leading-tight">
            {flowName}
          </p>
        </div>
        {status === 'done' && testcases.length > 0 && (
          <span className="text-[10px] px-2 py-1 rounded-full bg-primary/10 text-primary font-bold shrink-0">
            {testcases.length} scenarios
          </span>
        )}
      </div>

      {/* Section content */}
      {status === 'loading' ? (
        <SkeletonRows count={3} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-container-low border-b border-outline-variant/10">
              <tr>
                <th className="px-4 py-2 text-[9px] font-bold uppercase tracking-widest text-on-surface-variant w-[5%]">
                  #
                </th>
                <th className="px-4 py-2 text-[9px] font-bold uppercase tracking-widest text-on-surface-variant w-[13%]">
                  ID
                </th>
                <th className="px-4 py-2 text-[9px] font-bold uppercase tracking-widest text-on-surface-variant w-[32%]">
                  Scenario Name
                </th>
                <th className="px-4 py-2 text-[9px] font-bold uppercase tracking-widest text-on-surface-variant w-[10%]">
                  Type
                </th>
                <th className="px-4 py-2 text-[9px] font-bold uppercase tracking-widest text-on-surface-variant w-[10%]">
                  Priority
                </th>
                <th className="px-4 py-2 text-[9px] font-bold uppercase tracking-widest text-on-surface-variant w-[8%]">
                  Steps
                </th>
                <th className="px-4 py-2 w-[5%]"></th>
              </tr>
            </thead>
            <tbody>
              {testcases.map((tc, idx) => (
                <ScenarioRow
                  key={tc.id}
                  tc={tc}
                  idx={idx}
                  isLast={idx === testcases.length - 1}
                  isNew={newTcIds.has(tc.id)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const TYPE_STYLES: Record<string, string> = {
  happy: 'bg-primary/10 text-primary border-primary/20',
  functional: 'bg-primary/10 text-primary border-primary/20',
  negative: 'bg-error-container text-on-error-container border-error/20',
  error: 'bg-error-container text-on-error-container border-error/20',
  edge: 'bg-tertiary-container text-on-tertiary-container border-tertiary/20',
  boundary: 'bg-tertiary-container text-on-tertiary-container border-tertiary/20',
};

function getTypeStyle(type: string) {
  return (
    TYPE_STYLES[type.toLowerCase()] ??
    'bg-surface-container-highest text-on-surface-variant border-outline-variant/30'
  );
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

const ScenarioRow: React.FC<{
  tc: TestcaseItem;
  idx: number;
  isLast: boolean;
  isNew?: boolean;
}> = ({ tc, idx, isLast, isNew }) => {
  const [expanded, setExpanded] = useState(false);
  const [flash, setFlash] = useState(!!isNew);
  const sd = getScenarioData(tc);

  React.useEffect(() => {
    if (isNew) {
      const t = setTimeout(() => setFlash(false), 900);
      return () => clearTimeout(t);
    }
  }, [isNew]);

  if (!sd) return null;

  return (
    <>
      <tr
        className={`cursor-pointer select-none transition-colors ${
          !isLast ? 'border-b border-outline-variant/10' : ''
        } ${expanded ? 'bg-surface-container-highest/40' : 'hover:bg-surface-container-highest/60'}`}
        style={{
          backgroundColor: flash
            ? 'color-mix(in srgb, var(--md-sys-color-secondary, #6750a4) 6%, transparent)'
            : undefined,
          transition: 'background-color 700ms ease-out',
        }}
        onClick={() => setExpanded((v) => !v)}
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
          <span
            className={`inline-flex items-center justify-center px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${getTypeStyle(sd.type)}`}
          >
            {sd.type}
          </span>
        </td>
        <td className="px-4 py-3 align-middle w-[10%]">
          <span
            className={`text-[11px] uppercase font-bold tracking-wide ${getPriorityStyle(sd.priority)}`}
          >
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
          >
            expand_more
          </span>
        </td>
      </tr>

      {expanded && (
        <tr className="bg-surface-container-highest/30 border-b border-outline-variant/20">
          <td colSpan={7} className="px-6 py-4">
            <div className="grid grid-cols-1 gap-4">
              {sd.preconditions.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                    Điều kiện tiên quyết
                  </p>
                  <ul className="space-y-1">
                    {sd.preconditions.map((p, i) => (
                      <li key={i} className="flex items-start gap-2 text-[11px] text-on-surface">
                        <span className="material-symbols-outlined text-[12px] text-tertiary mt-0.5 shrink-0">
                          check_small
                        </span>
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {sd.steps.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                    Các bước thực hiện
                  </p>
                  <div className="space-y-2">
                    {sd.steps.map((step, i) => (
                      <div
                        key={i}
                        className="flex gap-3 bg-surface-container-low rounded-lg px-3 py-2 border border-outline-variant/10"
                      >
                        <span className="w-5 h-5 flex items-center justify-center rounded-full bg-secondary/10 text-secondary text-[9px] font-bold shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] text-on-surface font-medium">{step.action}</p>
                          <p className="text-[10px] text-primary mt-1 flex items-center gap-1">
                            <span className="material-symbols-outlined text-[11px]">
                              arrow_forward
                            </span>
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
                  <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1">
                    Kết quả mong đợi
                  </p>
                  <p className="text-[11px] text-on-surface bg-primary/5 border border-primary/20 rounded-lg px-3 py-2">
                    {sd.expected_outcome}
                  </p>
                </div>
              )}
              {Object.keys(sd.test_data).length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">
                    Test Data
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(sd.test_data).map(([k, v]) => (
                      <span
                        key={k}
                        className="text-[10px] font-mono bg-surface-container-highest px-2 py-1 rounded border border-outline-variant/20"
                      >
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
  const { currentProjectId, notifyAgent2Started, notifyAgent2Completed, restoreAgent2Session } =
    useAppStore();

  const [sourceTaskId, setSourceTaskId] = useState<string | null>(null);
  const [agent2TaskId, setAgent2TaskId] = useState<string | null>(null);
  const [testcases, setTestcases] = useState<TestcaseItem[]>([]);

  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);
  const [sseLogs, setSseLogs] = useState<string[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const sseCtrl = useRef<AbortController | null>(null);

  // Stale detection: true khi agent 2 results thuộc về agent 1 run CŨ
  const [staleWarning, setStaleWarning] = useState(false);
  const [inputManifest, setInputManifest] = useState<InputManifest | null>(null);
  const [savedInputSignature, setSavedInputSignature] = useState<string | null>(null);
  const [savedInputFlowKeys, setSavedInputFlowKeys] = useState<string[]>([]);
  const [inputDiff, setInputDiff] = useState<InputDiffResult>({
    status: 'missing_input',
    added: [],
    removed: [],
  });
  const [inputReviewed, setInputReviewed] = useState(false);
  const [sourceTaskOptions, setSourceTaskOptions] = useState<SourceTaskOption[]>([]);
  const [selectedSourceTaskId, setSelectedSourceTaskId] = useState<string | null>(null);
  const [sourceTaskLoading, setSourceTaskLoading] = useState(false);

  // Progressive reveal state
  const [sourceFlows, setSourceFlows] = useState<FlowSection[]>([]);
  const sourceFlowsRef = useRef<FlowSection[]>([]); // ref for access inside stale closures
  const [sectionStatus, setSectionStatus] = useState<Map<string, 'pending' | 'loading' | 'done'>>(
    new Map(),
  );
  const [newTcIds, setNewTcIds] = useState<Set<string>>(new Set());
  const [statusBarText, setStatusBarText] = useState('');

  // Flow navigation
  const [selectedFlow, setSelectedFlow] = useState<string | null>(null);
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');

  const canRunAgent2 =
    !!selectedSourceTaskId &&
    !!inputManifest &&
    inputManifest.sourceTaskId === selectedSourceTaskId &&
    !running &&
    (inputDiff.status !== 'changed' || inputReviewed);

  // ============================================================
  // Elapsed timer
  // ============================================================
  useEffect(() => {
    if (!running || !startTime) {
      setElapsed(0);
      return;
    }
    const interval = setInterval(
      () => setElapsed(Math.floor((Date.now() - startTime) / 1000)),
      1000,
    );
    return () => clearInterval(interval);
  }, [running, startTime]);

  // ============================================================
  // Load sessions on mount
  // ============================================================
  useEffect(() => {
    loadSessions();
    return () => {
      sseCtrl.current?.abort();
    };
  }, []);

  const loadSourceTaskOptions = async (candidateIds: string[], preferredTaskId?: string | null) => {
    setSourceTaskLoading(true);
    try {
      const listed = await api.listWorkflowTasks({
        type: 'extract-flows',
        status: 'completed',
        limit: 100,
      });
      const options: SourceTaskOption[] = listed
        .map((task) => {
          const flows = (task.result as { flows?: { source?: string }[] } | null)?.flows ?? [];
          if (!flows.length) return null;
          const featureCount = new Set(
            flows.map((f) => (f.source ?? '').split('>')[0]?.trim() || 'Khác'),
          ).size;
          return {
            taskId: task.task_id,
            updatedAt: task.updated_at,
            flowCount: flows.length,
            featureCount,
          };
        })
        .filter((v): v is SourceTaskOption => !!v);

      // Fallback candidates from session/history in case backend list is empty or partial.
      if (options.length === 0) {
        const uniqueIds = Array.from(new Set(candidateIds.filter(Boolean)));
        for (const id of uniqueIds) {
          try {
            const task = await api.getTaskStatus(id);
            if (task.type !== 'extract-flows' || task.status !== 'completed') continue;
            const flows = (task.result as { flows?: { source?: string }[] } | null)?.flows ?? [];
            if (flows.length === 0) continue;
            const featureCount = new Set(
              flows.map((f) => (f.source ?? '').split('>')[0]?.trim() || 'Khác'),
            ).size;
            options.push({
              taskId: id,
              updatedAt: task.updated_at,
              flowCount: flows.length,
              featureCount,
            });
          } catch {
            // ignore invalid candidate id
          }
        }
      }

      options.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
      setSourceTaskOptions(options);

      const selected =
        (preferredTaskId && options.find((o) => o.taskId === preferredTaskId)?.taskId) ||
        options[0]?.taskId ||
        null;
      setSelectedSourceTaskId(selected);
      setSourceTaskId(selected);
      if (!selected) {
        setInputManifest(null);
      }
    } finally {
      setSourceTaskLoading(false);
    }
  };

  const loadSessions = async () => {
    let currentSourceTaskId: string | null = null;
    let previousSelectedSourceTaskId: string | null = null;
    let inputTaskHistory: string[] = [];

    try {
      const s1 = await api.getSessionState('flow_analysis');
      if (s1?.taskId) {
        setSourceTaskId(s1.taskId);
        currentSourceTaskId = s1.taskId;
      }
    } catch {
      /* no session */
    }

    try {
      const s2 = await api.getSessionState('test_scenarios');
      if (s2?.taskId) {
        setAgent2TaskId(s2.taskId);
        setSavedInputSignature(s2.metadata?.inputSignature ?? null);
        setSavedInputFlowKeys(
          Array.isArray(s2.metadata?.inputFlowKeys) ? s2.metadata.inputFlowKeys : [],
        );
        previousSelectedSourceTaskId =
          s2.metadata?.selectedSourceTaskId ?? s2.metadata?.sourceTaskId ?? null;
        inputTaskHistory = Array.isArray(s2.metadata?.inputTaskHistory)
          ? s2.metadata.inputTaskHistory
          : [];

        // Stale check: agent 2 results được generate từ agent 1 run khác
        const savedSourceId = s2.metadata?.sourceTaskId;
        if (savedSourceId && currentSourceTaskId && savedSourceId !== currentSourceTaskId) {
          setStaleWarning(true);
        }

        const task = await api.getTaskStatus(s2.taskId);
        if (task?.status === 'completed') {
          restoreAgent2Session(s2.taskId, currentProjectId ?? '');
          if (task?.testcases?.length) setTestcases(task.testcases);
        }
      }
    } catch {
      /* no session */
    }

    const candidates = [
      currentSourceTaskId,
      previousSelectedSourceTaskId,
      ...inputTaskHistory,
    ].filter((v): v is string => !!v);
    await loadSourceTaskOptions(candidates, previousSelectedSourceTaskId || currentSourceTaskId);

    if (!candidates.length) {
      setInputManifest(null);
      setInputDiff({ status: 'missing_input', added: [], removed: [] });
    }
  };

  // Fetch flows from source task (agent 1 result) to pre-populate section list
  const fetchSourceFlows = async (sourceId: string, options?: { forRun?: boolean }) => {
    try {
      const task = await api.getTaskStatus(sourceId);
      const flows = (task?.result?.flows as { flowName: string; source?: string }[]) || [];
      const sections: FlowSection[] = flows.map((f) => ({
        flowName: f.flowName,
        featureName: f.source ? f.source.split('>')[0].trim() : '',
        sourcePath: f.source ?? '',
        stepCount: Array.isArray((f as any).steps) ? (f as any).steps.length : 0,
      }));
      setSourceFlows(sections);
      sourceFlowsRef.current = sections; // keep ref in sync for stale-closure access

      if (options?.forRun) {
        // Mark first flow as loading, rest as pending
        const statusMap = new Map<string, 'pending' | 'loading' | 'done'>();
        sections.forEach((s, i) => statusMap.set(s.flowName, i === 0 ? 'loading' : 'pending'));
        setSectionStatus(statusMap);
      }

      const featureCount = new Set(sections.map((s) => s.featureName)).size;
      const flowKeys = sections.map(toFlowKey);
      const manifest: InputManifest = {
        sourceTaskId: sourceId,
        capturedAt: task?.updated_at ?? new Date().toISOString(),
        flowCount: sections.length,
        featureCount,
        flowKeys,
        signature: buildInputSignature(flowKeys),
        flows: sections,
      };
      setInputManifest(manifest);
      return manifest;
    } catch {
      /* silent — progressive reveal degrades gracefully */
    }
    setInputManifest(null);
    return null;
  };

  useEffect(() => {
    if (!selectedSourceTaskId) {
      setInputManifest(null);
      return;
    }
    void fetchSourceFlows(selectedSourceTaskId, { forRun: false });
  }, [selectedSourceTaskId]);

  // ============================================================
  // Derived data
  // ============================================================
  const tree = useMemo(() => buildTree(testcases), [testcases]);

  // Auto-select "All flows" (null) whenever tree first loads — default to overview
  useEffect(() => {
    if (tree.length > 0 && selectedFlow === undefined) {
      setSelectedFlow(null);
    }
  }, [tree.length]);

  const filteredTestcases = useMemo(() => {
    let list = testcases;
    if (selectedFlow) {
      list = list.filter((tc) => {
        const sd = getScenarioData(tc);
        return (sd?.flow_name || tc.flowName) === selectedFlow;
      });
    }
    if (typeFilter !== 'all') {
      list = list.filter((tc) => {
        const type = String((tc.scenarioData as Record<string, unknown>)?.type ?? '');
        return matchesTypeFilter(type, typeFilter);
      });
    }
    return list;
  }, [testcases, selectedFlow, typeFilter]);

  const typeCounts = useMemo(() => {
    const source = selectedFlow
      ? testcases.filter((tc) => (getScenarioData(tc)?.flow_name || tc.flowName) === selectedFlow)
      : testcases;
    const c = { happy: 0, negative: 0, edge: 0, other: 0 };
    for (const tc of source) {
      const cls = classifyType(String((tc.scenarioData as Record<string, unknown>)?.type ?? ''));
      c[cls]++;
    }
    return c;
  }, [testcases, selectedFlow]);

  // Derive ordered flow list from testcases (used in done-state left panel)
  const doneFlows = useMemo(() => {
    const seen = new Set<string>();
    const result: FlowSection[] = [];
    for (const tc of testcases) {
      const flowName = tc.flowName || '';
      if (flowName && !seen.has(flowName)) {
        seen.add(flowName);
        result.push({ flowName, featureName: tc.featureName || '' });
      }
    }
    return result;
  }, [testcases]);

  useEffect(() => {
    const nextDiff = computeInputDiff(inputManifest, savedInputSignature, savedInputFlowKeys);
    setInputDiff(nextDiff);
  }, [inputManifest, savedInputSignature, savedInputFlowKeys]);

  useEffect(() => {
    setInputReviewed(inputDiff.status !== 'changed');
  }, [inputDiff.status]);

  // ============================================================
  // Run Agent 2
  // ============================================================
  const handleRunAgent2 = useCallback(async () => {
    if (!selectedSourceTaskId) {
      setRunError('Cần chọn task Agent 1 làm input.');
      return;
    }
    if (inputDiff.status === 'changed' && !inputReviewed) {
      setRunError('Input của Agent 2 đã thay đổi. Vui lòng review và xác nhận trước khi chạy.');
      return;
    }
    sseCtrl.current?.abort();
    setRunning(true);
    setRunError(null);
    setStaleWarning(false);
    setSseLogs([]);
    setTestcases([]);
    setSelectedFlow(null);
    setStartTime(Date.now());
    setSourceFlows([]);
    setSectionStatus(new Map());
    setNewTcIds(new Set());
    setStatusBarText('');

    try {
      // Refresh and lock latest input manifest from Agent 1 before running Agent 2.
      const manifest = await fetchSourceFlows(selectedSourceTaskId, { forRun: true });
      if (!manifest || manifest.flowCount === 0) {
        setRunning(false);
        setRunError('Không tìm thấy input flow từ Agent 1. Vui lòng chạy Agent 1 trước.');
        return;
      }

      const res = await api.generateTestcases({ task_id: selectedSourceTaskId });
      const newTaskId = res.task_id;
      setAgent2TaskId(newTaskId);
      notifyAgent2Started(newTaskId, currentProjectId ?? '');
      setSavedInputSignature(manifest.signature);
      setSavedInputFlowKeys(manifest.flowKeys);

      await api
        .saveSessionState('test_scenarios', {
          selectedDocIds: [],
          taskId: newTaskId,
          metadata: {
            sourceTaskId: selectedSourceTaskId,
            selectedSourceTaskId,
            inputTaskHistory: Array.from(
              new Set([selectedSourceTaskId, ...sourceTaskOptions.map((o) => o.taskId)]),
            ),
            lastRunAt: new Date().toISOString(),
            inputSignature: manifest.signature,
            inputFlowKeys: manifest.flowKeys,
            flowCount: manifest.flowCount,
            featureCount: manifest.featureCount,
            inputCapturedAt: manifest.capturedAt,
          },
        })
        .catch(() => {});

      sseCtrl.current = api.subscribeTaskSSE(newTaskId, {
        onProgress: (event) => {
          const log = String(event.data.log ?? event.data.step ?? event.data.status ?? '').trim();
          if (log) {
            setSseLogs((prev) => [...prev.slice(-100), log]);
            setStatusBarText(log);
          }
        },
        onPartial: (event) => {
          const incoming = event.data.testcases ?? [];
          if (incoming.length === 0) return;

          // Append new testcases to state
          setTestcases((prev) => [...prev, ...incoming]);

          // Flash newly arrived rows
          const ids = new Set(incoming.map((tc) => tc.id));
          setNewTcIds(ids);
          setTimeout(() => setNewTcIds(new Set()), 1200);

          // Determine which flow just completed from the first testcase
          const completedFlow = incoming[0].flowName;
          setStatusBarText(`Hoàn thành: ${completedFlow}`);

          // Update section statuses: mark completed flow as 'done', advance next to 'loading'
          // Use ref (not state) to avoid stale closure inside the updater function
          setSectionStatus((prev) => {
            const next = new Map(prev);
            next.set(completedFlow, 'done');
            const nextPending = sourceFlowsRef.current.find(
              (f) => (next.get(f.flowName) ?? 'pending') === 'pending',
            );
            if (nextPending) next.set(nextPending.flowName, 'loading');
            return next;
          });
        },
        onCompleted: async () => {
          notifyAgent2Completed(currentProjectId ?? '');
          setRunning(false);
          setStatusBarText('');
          // Mark all remaining loading/pending sections as done
          setSectionStatus((prev) => {
            const next = new Map(prev);
            for (const [k, v] of next) {
              if (v !== 'done') next.set(k, 'done');
            }
            return next;
          });
          // Final fetch to ensure state matches DB
          try {
            const task = await api.getTaskStatus(newTaskId);
            if (task?.testcases?.length) setTestcases(task.testcases);
          } catch {
            /* silent */
          }
        },
        onError: (event) => {
          setRunning(false);
          setStatusBarText('');
          setRunError(event.data.message || 'Agent 2 thất bại');
        },
      });
    } catch (e) {
      setRunning(false);
      setStatusBarText('');
      setRunError(e instanceof Error ? e.message : 'Không thể chạy Agent 2');
    }
  }, [selectedSourceTaskId, sourceTaskOptions, inputDiff.status, inputReviewed]);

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
      const doneCount = [...sectionStatus.values()].filter((v) => v === 'done').length;
      const totalCount = sourceFlows.length;
      return (
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 border-b border-outline-variant/20 shrink-0">
            <div className="flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-secondary text-base animate-spin">
                progress_activity
              </span>
              <span className="text-xs font-bold text-secondary">Agent 2 đang chạy...</span>
              <span className="ml-auto text-[10px] font-mono text-on-surface-variant">
                {elapsed}s
              </span>
            </div>
            {totalCount > 0 && (
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1 bg-surface-container-highest rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-secondary to-primary rounded-full transition-all duration-500"
                    style={{ width: `${Math.round((doneCount / totalCount) * 100)}%` }}
                  />
                </div>
                <span className="text-[9px] font-mono text-on-surface-variant shrink-0">
                  {doneCount}/{totalCount}
                </span>
              </div>
            )}
          </div>
          {/* Flow status list */}
          {sourceFlows.length > 0 ? (
            <div className="flex-1 overflow-y-auto p-3 space-y-0.5 custom-scrollbar">
              <p className="text-[9px] uppercase tracking-widest text-on-surface-variant font-bold px-1 mb-2">
                Flow Progress
              </p>
              {sourceFlows.map((flow) => {
                const status = sectionStatus.get(flow.flowName) ?? 'pending';
                const count = testcases.filter((tc) => tc.flowName === flow.flowName).length;
                return (
                  <div key={flow.flowName} className="flex items-center gap-2 py-1 px-2 rounded-lg">
                    {status === 'done' && (
                      <div className="w-2 h-2 rounded-full bg-primary shrink-0" />
                    )}
                    {status === 'loading' && (
                      <div className="w-2 h-2 rounded-full bg-secondary animate-pulse shrink-0" />
                    )}
                    {status === 'pending' && (
                      <div className="w-2 h-2 rounded-full bg-outline-variant/30 shrink-0" />
                    )}
                    <span
                      className={`text-[11px] flex-1 truncate leading-tight ${status === 'pending' ? 'text-on-surface-variant/40' : 'text-on-surface'}`}
                    >
                      {flow.flowName}
                    </span>
                    {count > 0 && (
                      <span className="text-[9px] font-mono text-on-surface-variant shrink-0">
                        {count}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center opacity-40">
              <span className="material-symbols-outlined text-2xl animate-pulse text-secondary">
                hourglass_top
              </span>
            </div>
          )}
        </div>
      );
    }
    return (
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Control area */}
        <div className="px-4 py-3 border-b border-outline-variant/20 shrink-0">
          <div className="mb-3 rounded-xl border border-outline-variant/25 bg-surface-container-low p-3">
            <div className="flex items-center justify-between gap-2 mb-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                Input cho Agent 2
              </p>
              <span
                className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                  inputDiff.status === 'up_to_date'
                    ? 'bg-primary/15 text-primary'
                    : inputDiff.status === 'changed'
                      ? 'bg-warning/15 text-warning'
                      : inputDiff.status === 'missing_input'
                        ? 'bg-error/15 text-error'
                        : 'bg-surface-container-highest text-on-surface-variant'
                }`}
              >
                {inputDiff.status === 'up_to_date'
                  ? 'Up-to-date'
                  : inputDiff.status === 'changed'
                    ? 'Input changed'
                    : inputDiff.status === 'missing_input'
                      ? 'Missing input'
                      : 'No snapshot'}
              </span>
            </div>
            <div className="mb-2">
              <label className="block text-[9px] uppercase tracking-widest text-on-surface-variant mb-1">
                Task Agent 1
              </label>
              <select
                value={selectedSourceTaskId ?? ''}
                onChange={(e) => {
                  const next = e.target.value || null;
                  setSelectedSourceTaskId(next);
                  setSourceTaskId(next);
                  setRunError(null);
                }}
                disabled={sourceTaskLoading || sourceTaskOptions.length === 0}
                className="w-full rounded-lg border border-outline-variant/30 bg-surface-container-high px-2 py-1.5 text-[11px] text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 disabled:opacity-60"
              >
                {sourceTaskOptions.length === 0 && <option value="">Không có task khả dụng</option>}
                {sourceTaskOptions.map((option) => (
                  <option key={option.taskId} value={option.taskId}>
                    {option.taskId.slice(0, 8)}... | {option.flowCount} flows |{' '}
                    {new Date(option.updatedAt).toLocaleString('vi-VN')}
                  </option>
                ))}
              </select>
            </div>
            {inputManifest ? (
              <>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <div className="rounded-lg bg-surface-container-high px-2 py-1">
                    <p className="text-[9px] uppercase text-on-surface-variant">Features</p>
                    <p className="text-xs font-bold text-on-surface">
                      {inputManifest.featureCount}
                    </p>
                  </div>
                  <div className="rounded-lg bg-surface-container-high px-2 py-1">
                    <p className="text-[9px] uppercase text-on-surface-variant">Flows</p>
                    <p className="text-xs font-bold text-on-surface">{inputManifest.flowCount}</p>
                  </div>
                </div>
                <p className="text-[10px] text-on-surface-variant mb-1 truncate">
                  sourceTaskId: {inputManifest.sourceTaskId}
                </p>
                {inputDiff.status === 'changed' && (
                  <div className="mt-2 rounded-lg border border-warning/30 bg-warning/10 px-2 py-1.5">
                    <p className="text-[10px] text-warning font-semibold">
                      +{inputDiff.added.length} mới / -{inputDiff.removed.length} bị xoá so với
                      snapshot cũ
                    </p>
                    {(inputDiff.added[0] || inputDiff.removed[0]) && (
                      <p className="text-[10px] text-warning/90 mt-1 truncate">
                        Ví dụ: {formatDiffKey(inputDiff.added[0] || inputDiff.removed[0])}
                      </p>
                    )}
                  </div>
                )}
              </>
            ) : (
              <p className="text-[10px] text-on-surface-variant">
                Chưa có kết quả Agent 1 để dựng input manifest.
              </p>
            )}
          </div>

          {staleWarning && (
            <div className="mb-2 px-3 py-2 rounded-lg bg-warning/10 border border-warning/30 flex items-start gap-2">
              <span className="material-symbols-outlined text-[14px] text-warning shrink-0 mt-0.5">
                warning
              </span>
              <p className="text-[10px] text-warning leading-tight">
                Dữ liệu nguồn đã thay đổi (file mới). Kết quả Agent 2 cũ đã bị xóa. Vui lòng chạy
                lại Agent 2.
              </p>
            </div>
          )}
          {!selectedSourceTaskId && (
            <p className="text-[10px] text-warning flex items-center gap-1 mb-2">
              <span className="material-symbols-outlined text-[12px]">warning</span>
              Chưa có kết quả Agent 1
            </p>
          )}
          {inputDiff.status === 'changed' && (
            <label className="flex items-start gap-2 mb-2 text-[10px] text-on-surface-variant">
              <input
                type="checkbox"
                checked={inputReviewed}
                onChange={(e) => setInputReviewed(e.target.checked)}
                className="mt-0.5 accent-primary"
              />
              Tôi đã review input mới của Agent 2 trước khi chạy.
            </label>
          )}
          <button
            onClick={handleRunAgent2}
            disabled={!canRunAgent2}
            className={`w-full py-2.5 rounded-xl font-headline font-bold text-xs flex items-center justify-center gap-2 transition-all
              ${
                testcases.length > 0
                  ? 'bg-surface-container-highest hover:bg-surface-dim border border-outline-variant/30 text-on-surface'
                  : 'bg-gradient-to-br from-secondary to-secondary-container text-white shadow-lg shadow-secondary/20 hover:scale-[1.02] active:scale-[0.98]'
              }
              disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100`}
          >
            <span className="material-symbols-outlined text-sm">
              {testcases.length > 0 ? 'refresh' : 'smart_toy'}
            </span>
            {testcases.length > 0 ? 'Chạy lại Agent 2' : 'Chạy Agent 2'}
          </button>
          {runError && <p className="text-[10px] text-error mt-2 leading-tight">{runError}</p>}
        </div>

        {/* Flat clickable flow list */}
        {doneFlows.length > 0 && (
          <div className="flex-1 overflow-y-auto p-3 space-y-0.5 custom-scrollbar">
            <p className="text-[9px] uppercase tracking-widest text-on-surface-variant font-bold px-1 mb-2">
              Flows
            </p>

            {/* "All flows" item */}
            <button
              onClick={() => {
                setSelectedFlow(null);
                setSelectedFeature(null);
                setTypeFilter('all');
              }}
              className={`flex items-center w-full text-left py-1.5 px-2 rounded-lg text-[11px] font-medium transition-all gap-2
                ${
                  !selectedFlow
                    ? 'bg-secondary/10 text-secondary font-bold'
                    : 'text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface'
                }`}
            >
              <span className="material-symbols-outlined text-[13px] shrink-0">all_inclusive</span>
              <span className="flex-1 truncate leading-tight">Tất cả flows</span>
              <span className="text-[9px] font-mono shrink-0">{testcases.length}</span>
            </button>

            {/* Individual flow items */}
            {doneFlows.map((flow) => {
              const isActive = selectedFlow === flow.flowName;
              const count = testcases.filter((tc) => tc.flowName === flow.flowName).length;
              return (
                <button
                  key={flow.flowName}
                  onClick={() => handleSelectFlow(flow.featureName, flow.flowName)}
                  className={`flex items-center w-full text-left py-1.5 px-2 rounded-lg text-[11px] font-medium transition-all gap-2
                    ${
                      isActive
                        ? 'bg-secondary/10 text-secondary font-bold'
                        : 'text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface'
                    }`}
                >
                  <div
                    className={`w-2 h-2 rounded-full shrink-0 ${isActive ? 'bg-secondary' : 'bg-primary'}`}
                  />
                  <span className="flex-1 truncate leading-tight">{flow.flowName}</span>
                  {count > 0 && <span className="text-[9px] font-mono shrink-0">{count}</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  // ============================================================
  // Render: Right panel
  // ============================================================
  const renderRightContent = () => {
    if (running) {
      return (
        <div className="relative h-full flex flex-col">
          {/* Scrollable progressive sections */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
            {sourceFlows.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center opacity-60">
                <span className="material-symbols-outlined text-4xl animate-spin text-secondary mb-3">
                  progress_activity
                </span>
                <p className="text-sm font-bold text-on-surface">Đang khởi động Agent 2...</p>
              </div>
            ) : (
              sourceFlows.map((flow) => {
                const status = sectionStatus.get(flow.flowName) ?? 'pending';
                const flowTestcases = testcases.filter((tc) => tc.flowName === flow.flowName);
                return (
                  <FlowSectionCard
                    key={flow.flowName}
                    flowName={flow.flowName}
                    featureName={flow.featureName}
                    status={status}
                    testcases={flowTestcases}
                    newTcIds={newTcIds}
                  />
                );
              })
            )}
          </div>

          {/* Sticky status bar */}
          <div className="shrink-0 border-t border-outline-variant/20 bg-surface-container-low px-4 py-2 flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse shrink-0" />
            <span className="text-[11px] text-on-surface-variant truncate flex-1">
              {statusBarText || `Đang xử lý... (${elapsed}s)`}
            </span>
            {testcases.length > 0 && (
              <span className="text-[10px] font-mono text-secondary shrink-0 font-bold">
                {testcases.length} scenarios
              </span>
            )}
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
          <button
            onClick={handleRunAgent2}
            disabled={!canRunAgent2}
            className="px-4 py-2 bg-secondary text-white rounded-lg font-bold text-xs hover:opacity-90 flex items-center gap-2"
          >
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
            {selectedSourceTaskId
              ? 'Bấm "Chạy Agent 2" để tạo test scenarios.'
              : 'Cần chạy Agent 1 trước.'}
          </p>
        </div>
      );
    }

    // "All flows" mode — stack all FlowSectionCards
    if (!selectedFlow) {
      return (
        <div className="space-y-4">
          {doneFlows.map((flow) => {
            const flowTcs = testcases
              .filter((tc) => tc.flowName === flow.flowName)
              .filter((tc) =>
                matchesTypeFilter(
                  String((tc.scenarioData as Record<string, unknown>)?.type ?? ''),
                  typeFilter,
                ),
              );
            return (
              <FlowSectionCard
                key={flow.flowName}
                flowName={flow.flowName}
                featureName={flow.featureName}
                status="done"
                testcases={flowTcs}
                newTcIds={newTcIds}
              />
            );
          })}
        </div>
      );
    }

    // Single flow mode
    if (filteredTestcases.length === 0) {
      return (
        <div className="h-full flex flex-col items-center justify-center opacity-40">
          <span className="material-symbols-outlined text-4xl mb-3">filter_list_off</span>
          <p className="text-sm font-medium">Không có scenario nào thuộc loại này.</p>
        </div>
      );
    }

    return (
      <FlowSectionCard
        flowName={selectedFlow}
        featureName={doneFlows.find((f) => f.flowName === selectedFlow)?.featureName ?? ''}
        status="done"
        testcases={filteredTestcases}
        newTcIds={newTcIds}
      />
    );
  };

  // ============================================================
  // Header status
  // ============================================================
  const renderStatusBadge = () => {
    if (running)
      return (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-secondary/10 text-secondary rounded-full text-[10px] font-bold uppercase tracking-widest">
          <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
          Đang xử lý
        </div>
      );
    if (testcases.length > 0)
      return (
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
    ? tree.flatMap((g) => g.flows).find((f) => f.flowName === selectedFlow)
    : null;

  const TYPE_TABS: { key: TypeFilter; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: currentFlow?.count ?? testcases.length },
    { key: 'happy', label: 'Happy', count: typeCounts.happy },
    { key: 'negative', label: 'Negative', count: typeCounts.negative },
    { key: 'edge', label: 'Edge', count: typeCounts.edge },
  ];

  // ============================================================
  // Main render
  // ============================================================
  return (
    <>
      <div className="px-6 py-4 flex flex-col h-full overflow-hidden animate-fade-up">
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
          <div className="w-[28%] flex flex-col app-panel overflow-hidden shrink-0">
            <div className="px-4 py-3 bg-surface-container-low border-b border-outline-variant/20 shrink-0">
              <span className="text-xs font-bold font-headline uppercase tracking-wide text-on-surface">
                {running ? 'Flow Progress' : testcases.length > 0 ? 'Flows' : 'Control Panel'}
              </span>
            </div>
            <div className="flex flex-col flex-1 overflow-hidden">{renderRunSection()}</div>
          </div>

          {/* ── Right Panel (72%) ── */}
          <div className="w-[72%] flex flex-col app-panel overflow-hidden min-h-0">
            {/* Panel header */}
            <div className="px-6 py-3 bg-surface-container-low border-b border-outline-variant/20 flex items-center justify-between shrink-0 gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-secondary text-xl shrink-0">
                  checklist
                </span>
                <div className="min-w-0">
                  {selectedFlow ? (
                    <>
                      <p className="text-[10px] text-on-surface-variant uppercase tracking-widest font-bold truncate">
                        {selectedFeature}
                      </p>
                      <p className="text-sm font-bold font-headline text-on-surface leading-tight truncate">
                        {selectedFlow}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm font-bold font-headline text-on-surface">
                      Scenario Board
                    </p>
                  )}
                </div>
              </div>

              {/* Type filter tabs */}
              {testcases.length > 0 && !running && (
                <div className="flex items-center gap-1 shrink-0">
                  {TYPE_TABS.map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setTypeFilter(tab.key)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1
                        ${
                          typeFilter === tab.key
                            ? 'bg-secondary text-white shadow-sm'
                            : 'bg-surface-container-highest text-on-surface-variant hover:bg-surface-dim'
                        }`}
                    >
                      {tab.label}
                      <span
                        className={`text-[9px] font-mono ${typeFilter === tab.key ? 'text-white/80' : 'text-on-surface-variant'}`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Panel content — when running, inner div manages scroll+sticky; otherwise outer scrolls */}
            <div
              className={`flex-1 bg-surface-container-lowest ${running ? 'overflow-hidden' : 'overflow-y-auto p-6 custom-scrollbar'}`}
            >
              {renderRightContent()}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
