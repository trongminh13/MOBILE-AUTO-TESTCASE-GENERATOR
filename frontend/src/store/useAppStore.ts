import { create } from 'zustand';
import * as api from '@/services/api';
import type {
  DocumentItem,
  FolderItem,
  ProjectItem,
  TaskItem,
  TaskStatus,
  UnknownResolution,
} from '@/services/api';

// =============================================================================
// State
// =============================================================================

interface AppState {
  // --- Documents ---
  documents: DocumentItem[];
  projects: ProjectItem[];
  folders: FolderItem[];
  currentProjectId: string | null;
  currentDocumentId: string | null;
  documentsLoading: boolean;

  // --- Tasks ---
  currentTaskId: string | null;
  currentTask: TaskItem | null;
  taskStatus: TaskStatus | null;
  taskResult: Record<string, unknown> | null;
  taskError: string | null;

  // --- SSE / Progress ---
  sseLogs: string[];
  sseActive: boolean;
  sseTokenCount: number; // Track tokens received during streaming
  sseStartTime: number | null; // Track when streaming started

  // --- UI State ---
  activeTab: string;

  // --- Actions: Documents ---
  fetchDocuments: (projectId?: string | null) => Promise<void>;
  fetchTree: () => Promise<void>;
  setCurrentProject: (id: string | null) => void;
  setCurrentDocument: (id: string | null) => void;

  // --- Actions: Workflows ---
  runExtractFlows: (documentIds: string[]) => Promise<void>;
  runGenerateTestcases: (sourceTaskId: string) => Promise<void>;
  runGenerateAutomation: (sourceTaskId: string) => Promise<void>;
  resolveUnknowns: (resolutions: UnknownResolution[]) => Promise<void>;

  // --- Actions: SSE ---
  startSSE: (taskId: string) => void;
  stopSSE: () => void;

  // --- Actions: Task result ---
  setTaskResult: (result: Record<string, unknown>) => void;
  setCurrentTaskId: (taskId: string | null) => void;
  fetchTaskResult: (taskId: string) => Promise<void>;
  clearTaskState: () => void;

  // --- Actions: UI ---
  setActiveTab: (tab: string) => void;
}

// =============================================================================
// SSE controller (singleton)
// =============================================================================

let sseAbort: AbortController | null = null;

// =============================================================================
// Store
// =============================================================================

export const useAppStore = create<AppState>((set, get) => ({
  // --- Initial state ---
  documents: [],
  projects: [],
  folders: [],
  currentProjectId: localStorage.getItem('currentProjectId'),
  currentDocumentId: null,
  documentsLoading: false,

  currentTaskId: null,
  currentTask: null,
  taskStatus: null,
  taskResult: null,
  taskError: null,

  sseLogs: [],
  sseActive: false,
  sseTokenCount: 0,
  sseStartTime: null,

  activeTab: 'documents',

  // --- Documents ---

  fetchDocuments: async (projectId) => {
    const targetProjectId = projectId ?? get().currentProjectId;
    set({ documentsLoading: true });
    try {
      const res = await api.listDocuments({ projectId: targetProjectId ?? undefined });
      set({ documents: res.data, documentsLoading: false });
    } catch {
      set({ documentsLoading: false });
    }
  },

  fetchTree: async () => {
    set({ documentsLoading: true });
    try {
      const res = await api.getDocumentTree();
      const projectId = get().currentProjectId || res.data.projects[0]?.project_id || null;
      if (projectId) {
        localStorage.setItem('currentProjectId', projectId);
      }
      set({
        projects: res.data.projects,
        folders: res.data.folders,
        currentProjectId: projectId,
        documents: res.data.documents,
        documentsLoading: false,
      });
    } catch {
      set({ documentsLoading: false });
    }
  },

  setCurrentProject: (id) => {
    if (id) {
      localStorage.setItem('currentProjectId', id);
    } else {
      localStorage.removeItem('currentProjectId');
    }
    set({ currentProjectId: id });
  },

  setCurrentDocument: (id) => set({ currentDocumentId: id }),

  // --- Workflow: Agent 1 ---

  runExtractFlows: async (documentIds: string[]) => {
    const res = await api.extractFlows({ document_ids: documentIds });
    
    // Save session state
    try {
      await api.saveSessionState('flow_analysis', {
        selectedDocIds: documentIds,
        taskId: res.task_id,
        metadata: {
          lastRunAt: new Date().toISOString(),
          docCount: documentIds.length,
          projectId: get().currentProjectId || undefined,
        },
      });
    } catch (e) {
      console.error('Failed to save session state:', e);
    }
    
    set({
      currentTaskId: res.task_id,
      taskStatus: res.status,
      sseLogs: [],
      taskError: null,
      taskResult: null,
      sseTokenCount: 0,
      sseStartTime: null,
    });
    get().startSSE(res.task_id);
  },

  // --- Workflow: Agent 2 ---

  runGenerateTestcases: async (sourceTaskId: string) => {
    const res = await api.generateTestcases({ task_id: sourceTaskId });
    set({
      currentTaskId: res.task_id,
      taskStatus: res.status,
      sseLogs: [],
      taskError: null,
      taskResult: null,
      sseTokenCount: 0,
      sseStartTime: null,
    });
    get().startSSE(res.task_id);
  },

  // --- Workflow: Agent 3 ---

  runGenerateAutomation: async (sourceTaskId: string) => {
    const res = await api.generateAutomation({ task_id: sourceTaskId });
    set({
      currentTaskId: res.task_id,
      taskStatus: res.status,
      sseLogs: [],
      taskError: null,
      taskResult: null,
      sseTokenCount: 0,
      sseStartTime: null,
    });
    get().startSSE(res.task_id);
  },

  // --- Resolve Unknowns ---

  resolveUnknowns: async (resolutions: UnknownResolution[]) => {
    const taskId = get().currentTaskId;
    if (!taskId) return;
    try {
      await api.resolveUnknowns({ task_id: taskId, resolutions });
      // Re-start SSE to get updated result
      get().startSSE(taskId);
    } catch (e: unknown) {
      set({
        taskError: e instanceof Error ? e.message : 'Failed to resolve unknowns',
      });
    }
  },

  // --- SSE ---

  startSSE: (taskId: string) => {
    // Stop existing
    if (sseAbort) sseAbort.abort();

    const startTime = Date.now();
    set({ sseStartTime: startTime, sseTokenCount: 0 });

    sseAbort = api.subscribeTaskSSE(taskId, {
      onProgress: (event) => {
        const log = event.data.log ?? event.data.step ?? '';
        set((s) => ({
          sseLogs: [...s.sseLogs.slice(-200), log],
          sseActive: true,
          sseTokenCount: s.sseTokenCount + 1,
        }));
      },
      onCompleted: (event) => {
        set({
          taskResult: event.data,
          taskStatus: 'completed',
          sseActive: false,
        });
      },
      onError: (event) => {
        set({
          taskError: event.data.message,
          taskStatus: 'failed',
          sseActive: false,
        });
      },
    });

    set({ sseActive: true, sseLogs: [] });
  },

  stopSSE: () => {
    if (sseAbort) {
      sseAbort.abort();
      sseAbort = null;
    }
    set({ sseActive: false });
  },

  // --- Task helpers ---

  setTaskResult: (result) => set({ taskResult: result }),
  setCurrentTaskId: (taskId) => set({ currentTaskId: taskId }),

  fetchTaskResult: async (taskId: string) => {
    try {
      const task = await api.getTaskStatus(taskId);
      if (task.result) {
        set({ taskResult: task.result as unknown as Record<string, unknown>, taskStatus: task.status });
      }
    } catch {
      // silent
    }
  },

  clearTaskState: () =>
    set({
      currentTaskId: null,
      currentTask: null,
      taskStatus: null,
      taskResult: null,
      taskError: null,
      sseLogs: [],
      sseActive: false,
      sseTokenCount: 0,
      sseStartTime: null,
    }),

  // --- UI ---

  setActiveTab: (tab) => set({ activeTab: tab }),
}));
