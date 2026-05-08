import axios from 'axios';
import { useQuotaStore } from '@/store/useQuotaStore';

// =============================================================================
// Base config
// =============================================================================

const getBaseURL = () => {
  // Production: use env variable
  // Development: use relative path (proxied by Vite)
  return import.meta.env.VITE_API_URL || '/api/v1';
};

const api = axios.create({
  baseURL: getBaseURL(),
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
});

const AUTH_STORAGE_KEY = 'a20_app_auth_session';

// =============================================================================
// TypeScript interfaces — matching API contract & Backend responses
// =============================================================================

// --- Documents ---

export interface UploadDocumentResponse {
  status: 'success';
  data: {
    document_id: string;
    file_name: string;
    file_type: string;
  };
}

export interface DocumentItem {
  document_id: string;
  project_id: string;
  folder_id?: string | null;
  file_name: string;
  file_type: string;
  file_size: number;
  status: 'uploaded' | 'processing' | 'processed' | 'failed';
  created_at: string;
}

export interface ProjectItem {
  project_id: string;
  name: string;
  role?: ProjectRole;
  created_at: string;
  updated_at: string;
}

export type ProjectRole = 'owner' | 'admin' | 'editor' | 'viewer';

export interface ProjectMemberItem {
  project_id: string;
  user_id: string;
  role: ProjectRole;
  invited_by: string | null;
  joined_at: string;
  created_at: string;
  email: string | null;
  full_name: string | null;
}

export interface ProjectInvitationItem {
  invitation_id: string;
  project_id: string;
  project_name: string | null;
  email: string;
  role: Exclude<ProjectRole, 'owner'>;
  status: 'pending' | 'accepted' | 'revoked' | 'expired';
  invited_by: string;
  expires_at: string;
  created_at: string;
}

export interface FolderItem {
  folder_id: string;
  project_id: string;
  parent_id: string | null;
  name: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ListDocumentsResponse {
  status: 'success';
  data: DocumentItem[];
  total: number;
}

export interface ListProjectsResponse {
  status: 'success';
  data: ProjectItem[];
}

export interface ListFoldersResponse {
  status: 'success';
  data: FolderItem[];
}

export interface TreeResponse {
  status: 'success';
  data: {
    projects: ProjectItem[];
    folders: FolderItem[];
    documents: DocumentItem[];
  };
}

// --- Tasks / Workflows ---

export type TaskType = 'extract-flows' | 'generate-testcases' | 'generate-automation';

export type TaskStatus = 'pending' | 'processing' | 'completed' | 'failed';

export type VersionStatus = 'draft' | 'committed';

export interface TaskItem {
  task_id: string;
  type: TaskType;
  status: TaskStatus;
  result: Record<string, unknown> | null;
  error: string | null;
  created_at: string;
  updated_at: string;
  document?: {
    id: string;
    fileName: string;
    fileType: string;
  };
  testcases?: TestcaseItem[];
  version_status?: VersionStatus;
  input_content_hash?: string | null;
  output_content_hash?: string | null;
  source_run_id?: string | null;
}

// --- Pipeline Versioning ---

export interface StalenessAgentInfo {
  taskId: string;
  versionStatus: VersionStatus;
  outputContentHash: string | null;
  isDraft: boolean;
  isStale?: boolean;
  upstreamHash?: string | null;
}

export interface StalenessResult {
  agent1: StalenessAgentInfo | null;
  agent2: (StalenessAgentInfo & { isStale: boolean; upstreamHash: string | null }) | null;
  agent3: (StalenessAgentInfo & { isStale: boolean; upstreamHash: string | null }) | null;
}

export interface WorkflowTaskSummary {
  task_id: string;
  type: TaskType;
  status: TaskStatus;
  result: Record<string, unknown> | null;
  error: string | null;
  created_at: string;
  updated_at: string;
}

export interface TestcaseItem {
  id: string;
  taskId: string;
  featureName: string;
  flowName: string;
  scenarioData: Record<string, unknown> | null;
  automationYaml: string | null;
  yamlFilename: string | null;
  createdAt: string;
  updatedAt: string;
}

// --- Agent 1: Extract Flows ---

export interface ExtractFlowsRequest {
  project_id: string;
  document_ids: string[];
  prompt_profile?: string;
  feedback_prompt?: string;
}

export interface ExtractFlowsResponse {
  task_id: string;
  status: TaskStatus;
}

// --- Agent 1: Resolve Unknowns ---

export interface UnknownResolution {
  unknown_text: string;
  user_feedback: string;
}

export interface ResolveUnknownsRequest {
  task_id: string;
  resolutions: UnknownResolution[];
}

export interface ResolveUnknownsResponse {
  status: 'success';
  data: {
    task_id: string;
    status: TaskStatus;
    result: Record<string, unknown>;
  };
}

// --- Agent 2: Generate Testcases ---

export interface GenerateTestcasesRequest {
  task_id: string;
  feedback_prompt?: string;
  selected_flow_names?: string[];
  previous_task_id?: string;
}

export interface GenerateTestcasesResponse {
  task_id: string;
  status: TaskStatus;
}

// --- Agent 3: Generate Automation ---

export interface GenerateAutomationRequest {
  task_id: string;
  framework?: string;
  feedback_prompt?: string;
  selected_scenario_ids?: string[];
  previous_task_id?: string;
}

export interface GenerateAutomationResponse {
  task_id: string;
  status: TaskStatus;
}

export interface YamlFile {
  filename: string;
  content: string;
}

// --- Auth ---

export interface AuthUser {
  id: string;
  email: string | null;
  user_metadata?: Record<string, any> | null;
}

export interface AuthSession {
  access_token: string;
  refresh_token: string | null;
  expires_at: number | null;
  user: AuthUser | null;
}

// --- Profile ---

export interface Profile {
  user_id: string;
  email: string | null;
  full_name: string | null;
  age: number | null;
  job_title: string | null;
  address: string | null;
  phone: string | null;
  bio: string | null;
  avatar_url: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface ProfilePayload {
  full_name?: string | null;
  age?: number | null;
  job_title?: string | null;
  address?: string | null;
  phone?: string | null;
  bio?: string | null;
}

// --- Quota ---

export interface QuotaSummary {
  planId: string;
  status: 'active' | 'quota_exceeded' | 'expired' | 'suspended';
  creditsUsed: number;
  creditsTotal: number;
  creditsRemaining: number;
  periodStart: string;
  periodEnd: string | null;
  usage30d: {
    tokenTotal: number;
    creditsCharged: number;
  };
}

// --- SSE Events (parsed from event-stream) ---

export interface SSEProgressEvent {
  event: 'progress';
  data: {
    step: string;
    status?: string;
    log?: string;
  };
}

export interface SSECompletedEvent {
  event: 'completed';
  data: Record<string, unknown>;
}

export interface SSEPartialEvent {
  event: 'partial';
  data: {
    testcases: TestcaseItem[];
  };
}

export interface SSEErrorEvent {
  event: 'error';
  data: {
    message: string;
  };
}

export type SSEEvent = SSEProgressEvent | SSEPartialEvent | SSECompletedEvent | SSEErrorEvent;

// =============================================================================
// API functions
// =============================================================================

// --- Auth ---

const parseSession = (raw: string | null): AuthSession | null => {
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.access_token) return null;
    return parsed;
  } catch {
    return null;
  }
};

export function getStoredAuthSession(): AuthSession | null {
  return parseSession(localStorage.getItem(AUTH_STORAGE_KEY));
}

export function setStoredAuthSession(session: AuthSession | null): void {
  if (!session) {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return;
  }

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
}

export function clearStoredAuthSession(): void {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export async function signUpWithEmail(payload: {
  email: string;
  password: string;
  company_name?: string;
  company_email?: string;
  job_title?: string;
  redirect_to?: string;
}): Promise<{ session: AuthSession | null; user: AuthUser | null }> {
  const { data } = await api.post<{
    status: 'success';
    data: { session: AuthSession | null; user: AuthUser | null };
  }>('/auth/sign-up', payload);
  return data.data;
}

export async function signInWithEmail(payload: {
  email: string;
  password: string;
}): Promise<{ session: AuthSession | null; user: AuthUser | null }> {
  const { data } = await api.post<{
    status: 'success';
    data: { session: AuthSession | null; user: AuthUser | null };
  }>('/auth/sign-in', payload);
  return data.data;
}

export async function getOAuthUrl(payload: {
  provider: 'google' | 'github';
  redirect_to?: string;
}): Promise<{ url: string | null }> {
  const { data } = await api.post<{
    status: 'success';
    data: { url: string | null };
  }>('/auth/oauth-url', payload);
  return data.data;
}

export async function getCurrentUser(): Promise<AuthUser> {
  const { data } = await api.get<{
    status: 'success';
    data: { user: AuthUser };
  }>('/auth/me');
  return data.data.user;
}

export async function signOutAuth(): Promise<void> {
  await api.post('/auth/sign-out');
}

export async function requestPasswordReset(payload: {
  email: string;
  redirect_to?: string;
}): Promise<void> {
  await api.post('/auth/reset-password', payload);
}

export async function updatePassword(payload: { password: string }): Promise<void> {
  await api.post('/auth/update-password', payload);
}

// --- Profile ---

export async function getProfile(): Promise<Profile> {
  const { data } = await api.get<{
    status: 'success';
    data: Profile;
  }>('/profile');
  return data.data;
}

export async function createProfile(payload: ProfilePayload): Promise<Profile> {
  const { data } = await api.post<{
    status: 'success';
    data: Profile;
  }>('/profile', payload);
  return data.data;
}

export async function updateProfile(payload: ProfilePayload): Promise<Profile> {
  const { data } = await api.patch<{
    status: 'success';
    data: Profile;
  }>('/profile', payload);
  return data.data;
}

export async function deleteProfile(): Promise<void> {
  await api.delete('/profile');
}

export async function uploadProfileAvatar(file: File): Promise<Profile> {
  const formData = new FormData();
  formData.append('avatar', file);

  const { data } = await api.post<{
    status: 'success';
    data: Profile;
  }>('/profile/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data;
}

// --- Document Management ---

/**
 * Upload a document file to Supabase Storage via Backend.
 * POST /api/v1/documents/upload
 */
export async function uploadDocument(
  file: File,
  projectId: string,
  folderId?: string,
): Promise<UploadDocumentResponse> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('project_id', projectId);
  if (folderId) formData.append('folder_id', folderId);

  const { data } = await api.post<UploadDocumentResponse>('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

/**
 * List all documents with pagination.
 * GET /api/v1/documents
 */
export async function listDocuments(params?: {
  limit?: number;
  offset?: number;
  projectId?: string;
}): Promise<ListDocumentsResponse> {
  const { data } = await api.get<ListDocumentsResponse>('/documents', {
    params: {
      limit: params?.limit ?? 50,
      offset: params?.offset ?? 0,
      project_id: params?.projectId,
    },
  });
  return data;
}

/**
 * Get a single document by ID.
 * GET /api/v1/documents/:id
 */
export async function getDocument(documentId: string): Promise<DocumentItem> {
  const { data } = await api.get<{ status: string; data: DocumentItem }>(
    `/documents/${documentId}`,
  );
  return data.data;
}

/**
 * Delete a document.
 * DELETE /api/v1/documents/:id
 */
export async function deleteDocument(documentId: string): Promise<void> {
  await api.delete(`/documents/${documentId}`);
}

export async function renameDocument(
  documentId: string,
  fileName: string,
): Promise<{ status: string; data: DocumentItem }> {
  const { data } = await api.patch<{ status: string; data: DocumentItem }>(
    `/documents/${documentId}`,
    { file_name: fileName },
  );
  return data;
}

export async function moveDocument(
  documentId: string,
  payload: { project_id?: string; folder_id?: string | null },
): Promise<{ status: string; data: DocumentItem }> {
  const { data } = await api.patch<{ status: string; data: DocumentItem }>(
    `/documents/${documentId}/move`,
    payload,
  );
  return data;
}

// --- Projects / Folders / Tree ---

export async function listProjects(): Promise<ListProjectsResponse> {
  const { data } = await api.get<ListProjectsResponse>('/projects');
  return data;
}

export async function createProject(name: string): Promise<{ status: string; data: ProjectItem }> {
  const { data } = await api.post<{ status: string; data: ProjectItem }>('/projects', { name });
  return data;
}

export async function renameProject(
  projectId: string,
  name: string,
): Promise<{ status: string; data: ProjectItem }> {
  const { data } = await api.patch<{ status: string; data: ProjectItem }>(
    `/projects/${projectId}`,
    { name },
  );
  return data;
}

export async function deleteProject(projectId: string): Promise<void> {
  await api.delete(`/projects/${projectId}`);
}

export async function listProjectMembers(projectId: string): Promise<ProjectMemberItem[]> {
  const { data } = await api.get<{ status: string; data: ProjectMemberItem[] }>(
    `/projects/${projectId}/members`,
  );
  return data.data;
}

export async function inviteProjectMember(
  projectId: string,
  payload: { email: string; role: Exclude<ProjectRole, 'owner'> },
): Promise<ProjectInvitationItem> {
  const { data } = await api.post<{ status: string; data: ProjectInvitationItem }>(
    `/projects/${projectId}/invitations`,
    payload,
  );
  return data.data;
}

export async function listProjectInvitations(projectId: string): Promise<ProjectInvitationItem[]> {
  const { data } = await api.get<{ status: string; data: ProjectInvitationItem[] }>(
    `/projects/${projectId}/invitations`,
  );
  return data.data;
}

export async function updateProjectMemberRole(
  projectId: string,
  userId: string,
  role: ProjectRole,
): Promise<ProjectMemberItem> {
  const { data } = await api.patch<{ status: string; data: ProjectMemberItem }>(
    `/projects/${projectId}/members/${userId}`,
    { role },
  );
  return data.data;
}

export async function removeProjectMember(projectId: string, userId: string): Promise<void> {
  await api.delete(`/projects/${projectId}/members/${userId}`);
}

export async function revokeProjectInvitation(
  projectId: string,
  invitationId: string,
): Promise<ProjectInvitationItem> {
  const { data } = await api.delete<{ status: string; data: ProjectInvitationItem }>(
    `/projects/${projectId}/invitations/${invitationId}`,
  );
  return data.data;
}

export async function listMyInvitations(): Promise<ProjectInvitationItem[]> {
  const { data } = await api.get<{ status: string; data: ProjectInvitationItem[] }>(
    '/invitations/mine',
  );
  return data.data;
}

export async function acceptInvitation(payload: {
  invitation_id?: string;
  token?: string;
}): Promise<ProjectInvitationItem> {
  const { data } = await api.post<{ status: string; data: ProjectInvitationItem }>(
    '/invitations/accept',
    payload,
  );
  return data.data;
}

export async function listFolders(projectId: string): Promise<ListFoldersResponse> {
  const { data } = await api.get<ListFoldersResponse>('/folders', {
    params: { project_id: projectId },
  });
  return data;
}

export async function createFolder(payload: {
  project_id: string;
  parent_id?: string | null;
  name: string;
}): Promise<{ status: string; data: FolderItem }> {
  const { data } = await api.post<{ status: string; data: FolderItem }>('/folders', payload);
  return data;
}

export async function renameFolder(
  folderId: string,
  name: string,
): Promise<{ status: string; data: FolderItem }> {
  const { data } = await api.patch<{ status: string; data: FolderItem }>(`/folders/${folderId}`, {
    name,
  });
  return data;
}

export async function moveFolder(
  folderId: string,
  payload: { project_id?: string; parent_id?: string | null; sort_order?: number },
): Promise<{ status: string; data: FolderItem }> {
  const { data } = await api.patch<{ status: string; data: FolderItem }>(
    `/folders/${folderId}/move`,
    payload,
  );
  return data;
}

export async function deleteFolder(folderId: string): Promise<void> {
  await api.delete(`/folders/${folderId}`);
}

export async function getDocumentTree(): Promise<TreeResponse> {
  const { data } = await api.get<TreeResponse>('/tree');
  return data;
}

// --- Document Preview ---

export interface DocumentPreviewResponse {
  status: 'success';
  data: {
    url: string;
    file_type: string;
    file_name: string;
  };
}

export interface DocumentContentResponse {
  status: 'success';
  data: {
    content: string;
    file_type: string;
    file_name: string;
  };
}

/**
 * Get a signed URL to preview/download a document file.
 * GET /api/v1/documents/:id/preview
 */
export async function getDocumentPreview(documentId: string): Promise<DocumentPreviewResponse> {
  const { data } = await api.get<DocumentPreviewResponse>(`/documents/${documentId}/preview`);
  return data;
}

export async function getDocumentContent(documentId: string): Promise<DocumentContentResponse> {
  const { data } = await api.get<DocumentContentResponse>(`/documents/${documentId}/content`);
  return data;
}

// --- Workflow: Agent 1 — Extract Flows ---

/**
 * Start Agent 1 to extract UX flows from a document.
 * Returns immediately; listen to SSE for progress.
 * POST /api/v1/workflows/extract-flows
 */
export async function extractFlows(payload: ExtractFlowsRequest): Promise<ExtractFlowsResponse> {
  const { data } = await api.post<ExtractFlowsResponse>('/workflows/extract-flows', payload);
  return data;
}

/**
 * Send BA/QC resolutions for unknowns from Agent 1 output.
 * POST /api/v1/workflows/resolve-unknowns
 */
export async function resolveUnknowns(
  payload: ResolveUnknownsRequest,
): Promise<ResolveUnknownsResponse> {
  const { data } = await api.post<ResolveUnknownsResponse>('/workflows/resolve-unknowns', payload);
  return data;
}

// --- Workflow: Agent 2 — Generate Test Scenarios ---

/**
 * Start Agent 2 to generate QA scenarios from Agent 1 results.
 * POST /api/v1/workflows/generate-testcases
 */
export async function generateTestcases(
  payload: GenerateTestcasesRequest,
): Promise<GenerateTestcasesResponse> {
  const { data } = await api.post<GenerateTestcasesResponse>(
    '/workflows/generate-testcases',
    payload,
  );
  return data;
}

// --- Workflow: Agent 3 — Generate Automation YAML ---

/**
 * Start Agent 3 to generate YAML automation scripts.
 * POST /api/v1/workflows/generate-automation
 */
export async function generateAutomation(
  payload: GenerateAutomationRequest,
): Promise<GenerateAutomationResponse> {
  const { data } = await api.post<GenerateAutomationResponse>(
    '/workflows/generate-automation',
    payload,
  );
  return data;
}

// --- Task Status (polling + SSE) ---

/**
 * Get task status as a one-time JSON response.
 * GET /api/v1/workflows/tasks/:task_id
 */
export async function getTaskStatus(taskId: string): Promise<TaskItem> {
  const { data } = await api.get<{ status: string; data: TaskItem }>(`/workflows/tasks/${taskId}`);
  return data.data;
}

/**
 * DELETE /api/v1/workflows/tasks/:taskId
 */
export async function deleteTask(taskId: string): Promise<void> {
  await api.delete(`/workflows/tasks/${taskId}`);
}

/**
 * List tasks with optional filters.
 * GET /api/v1/workflows/tasks
 */
export async function listWorkflowTasks(params?: {
  type?: TaskType;
  status?: TaskStatus;
  limit?: number;
  projectId?: string;
}): Promise<WorkflowTaskSummary[]> {
  const { data } = await api.get<{ status: string; data: WorkflowTaskSummary[] }>(
    '/workflows/tasks',
    {
      params: {
        type: params?.type,
        status: params?.status,
        limit: params?.limit ?? 50,
        project_id: params?.projectId,
      },
    },
  );
  return data.data;
}

/**
 * Get the latest completed task for a document.
 * GET /api/v1/workflows/latest/:documentId
 */
export async function getLatestTask(documentId: string): Promise<TaskItem | null> {
  const { data } = await api.get<{ status: string; data: TaskItem | null }>(
    `/workflows/latest/${documentId}`,
  );
  return data.data;
}

/**
 * Commit a draft task — signals user acceptance and unlocks the next agent stage.
 * POST /api/v1/workflows/tasks/:taskId/commit
 */
export async function commitTask(taskId: string): Promise<{ task_id: string; version_status: VersionStatus }> {
  const { data } = await api.post<{ status: string; data: { task_id: string; type: string; version_status: VersionStatus } }>(
    `/workflows/tasks/${taskId}/commit`,
  );
  return data.data;
}

/**
 * Check staleness for all pipeline stages in a project.
 * GET /api/v1/workflows/staleness?project_id=xxx
 */
export async function checkStaleness(projectId: string): Promise<StalenessResult> {
  const { data } = await api.get<{ status: string; data: StalenessResult }>(
    '/workflows/staleness',
    { params: { project_id: projectId } },
  );
  return data.data;
}

/**
 * Subscribe to task status via Server-Sent Events (SSE).
 * GET /api/v1/workflows/status/:task_id
 *
 * Returns an EventSource for streaming. The caller should attach
 * `onmessage`, `addEventListener('progress')`, etc.
 *
 * For programmatic parsing, use `subscribeTaskSSE()` below which
 * returns an AbortController + callback.
 */
export function createTaskEventSource(taskId: string): EventSource {
  const baseURL = getBaseURL();
  const session = getStoredAuthSession();
  const query = session?.access_token
    ? `?access_token=${encodeURIComponent(session.access_token)}`
    : '';
  const url = `${baseURL}/workflows/status/${taskId}${query}`;
  return new EventSource(url);
}

/**
 * Subscribe to task SSE stream with a callback.
 * Returns an AbortController — call `.abort()` to unsubscribe.
 *
 * Usage:
 *   const ctrl = subscribeTaskSSE(taskId, {
 *     onProgress: (e) => console.log(e.data.step, e.data.log),
 *     onCompleted: (e) => console.log('Done', e.data),
 *     onError: (e) => console.error(e.data.message),
 *   });
 *   // later: ctrl.abort();
 */
export function subscribeTaskSSE(
  taskId: string,
  handlers: {
    onProgress?: (event: SSEProgressEvent) => void;
    onPartial?: (event: SSEPartialEvent) => void;
    onCompleted?: (event: SSECompletedEvent) => void;
    onError?: (event: SSEErrorEvent) => void;
  },
): AbortController {
  const es = createTaskEventSource(taskId);
  const ctrl = new AbortController();
  let isTerminal = false;
  let isAborted = false;

  es.addEventListener('progress', (raw) => {
    try {
      const data = JSON.parse((raw as MessageEvent).data);
      handlers.onProgress?.({ event: 'progress', data });
    } catch {
      /* skip malformed */
    }
  });

  es.addEventListener('partial', (raw) => {
    try {
      const data = JSON.parse((raw as MessageEvent).data);
      handlers.onPartial?.({ event: 'partial', data });
    } catch {
      /* skip malformed */
    }
  });

  es.addEventListener('completed', (raw) => {
    if (isTerminal || isAborted) return;
    try {
      const data = JSON.parse((raw as MessageEvent).data);
      isTerminal = true;
      handlers.onCompleted?.({ event: 'completed', data });
      es.close();
    } catch {
      /* skip malformed */
    }
  });

  es.addEventListener('error', (raw) => {
    if (isTerminal || isAborted) return;
    try {
      const data = JSON.parse((raw as MessageEvent).data);
      isTerminal = true;
      handlers.onError?.({ event: 'error', data });
    } catch {
      /* skip malformed */
    }
    es.close();
  });

  es.onerror = async () => {
    if (isTerminal || isAborted) return;

    // Transient network/proxy issues can trigger onerror while EventSource is reconnecting.
    // Let native auto-reconnect continue instead of force-closing.
    if (es.readyState === EventSource.CONNECTING) {
      return;
    }

    // Only treat as fatal when browser has fully closed the connection.
    if (es.readyState === EventSource.CLOSED) {
      try {
        const task = await getTaskStatus(taskId);
        if (task.status === 'completed') {
          isTerminal = true;
          handlers.onCompleted?.({
            event: 'completed',
            data: task.result ?? {},
          });
          return;
        }

        if (task.status === 'failed') {
          isTerminal = true;
          handlers.onError?.({
            event: 'error',
            data: { message: task.error ?? 'Task failed' },
          });
          return;
        }
      } catch {
        // Ignore status lookup errors and fallback to generic message below.
      }

      isTerminal = true;
      handlers.onError?.({
        event: 'error',
        data: { message: 'SSE connection closed unexpectedly' },
      });
    }
  };

  ctrl.signal.addEventListener(
    'abort',
    () => {
      isAborted = true;
      es.close();
    },
    { once: true },
  );

  return ctrl;
}

// =============================================================================
// Polling helper (fallback when SSE is not available)
// =============================================================================

/**
 * Poll task status until it reaches a terminal state.
 * Returns the final task or rejects on timeout/error.
 */
export async function pollTaskStatus(
  taskId: string,
  options?: {
    intervalMs?: number;
    timeoutMs?: number;
    terminalStates?: TaskStatus[];
  },
): Promise<TaskItem> {
  const interval = options?.intervalMs ?? 3_000;
  const timeout = options?.timeoutMs ?? 5 * 60 * 1_000; // 5 min default
  const terminals = options?.terminalStates ?? ['completed', 'failed'];

  const start = Date.now();

  while (Date.now() - start < timeout) {
    const task = await getTaskStatus(taskId);

    if (terminals.includes(task.status)) {
      if (task.status === 'failed') {
        throw new Error(task.error ?? 'Task failed with unknown error');
      }
      return task;
    }

    await new Promise((r) => setTimeout(r, interval));
  }

  throw new Error(`Task ${taskId} timed out after ${timeout}ms`);
}

// =============================================================================
// Interceptors
// =============================================================================

api.interceptors.request.use(async (config) => {
  const session = getStoredAuthSession();
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const message = error.response?.data?.message ?? error.message ?? 'Unknown error';
    console.error('[API Error]', message, error.response?.status);

    if (error.response?.status === 401) {
      clearStoredAuthSession();
      if (window.location.pathname !== '/auth') {
        window.location.href = '/auth';
      }
    }

    if (error.response?.status === 402) {
      // Refresh quota state so QuotaWarningBanner shows the blocked state.
      // Avoid hard redirect — the banner + disabled buttons give the user a
      // contextual upgrade prompt without losing their current page.
      useQuotaStore.getState().fetch().catch(() => {});
    }

    return Promise.reject(error);
  },
);

export default api;

// =============================================================================
// Session State (for persisting UI state between sessions)
// =============================================================================

export interface SessionState {
  id: string;
  page: string;
  selectedDocIds: string[];
  taskId: string | null;
  metadata: {
    lastRunAt?: string;
    flowCount?: number;
    featureCount?: number;
    docCount?: number;
    projectId?: string;
    sourceTaskId?: string;
    selectedSourceTaskId?: string;
    inputTaskHistory?: string[];
    inputSignature?: string;
    inputFlowKeys?: string[];
    inputCapturedAt?: string;
  };
  createdAt: string;
  updatedAt: string;
}

/**
 * Save session state
 * POST /api/v1/sessions/:page
 */
export async function saveSessionState(
  page: string,
  data: {
    selectedDocIds: string[];
    taskId?: string;
    metadata?: Record<string, any>;
  },
): Promise<SessionState> {
  const { data: response } = await api.post<{ status: string; data: SessionState }>(
    `/sessions/${page}`,
    data,
  );
  return response.data;
}

/**
 * Get session state
 * GET /api/v1/sessions/:page
 */
export async function getSessionState(
  page: string,
  projectId?: string | null,
): Promise<SessionState | null> {
  const { data: response } = await api.get<{ status: string; data: SessionState | null }>(
    `/sessions/${page}`,
    { params: { project_id: projectId || undefined } },
  );
  return response.data;
}

/**
 * Delete session state
 * DELETE /api/v1/sessions/:page
 */
export async function deleteSessionState(page: string, projectId?: string | null): Promise<void> {
  await api.delete(`/sessions/${page}`, { params: { project_id: projectId || undefined } });
}

// --- Quota ---

export async function getQuotaSummary(): Promise<QuotaSummary> {
  const { data } = await api.get<{ status: string; data: QuotaSummary }>('/quota');
  return data.data;
}
