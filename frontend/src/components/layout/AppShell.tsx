import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { useTheme } from '@/theme';
import { ProjectPanel } from './ProjectPanel';
import { WorkflowStepper } from './WorkflowStepper';
import { useWorkflowState, type StepId } from '@/hooks/useWorkflowState';
import { useApiActions } from '@/hooks/useApiActions';
import { useAppStore } from '@/store';
import { DocumentManagement } from '@/pages/DocumentManagement';
import { FlowAnalysis } from '@/pages/FlowAnalysis';
import { TestScenarios } from '@/pages/TestScenarios';
import { YamlExport } from '@/pages/YamlExport';
import { ProfilePage } from '@/pages/Profile';
import { getProfile, type Profile } from '@/services/api';

// ---------------------------------------------------------------------------
// Top bar (standalone, in-flow — not fixed)
// ---------------------------------------------------------------------------
function AppTopBar() {
  const { resolvedMode, toggleMode } = useTheme();
  const { user, signOut } = useAuthStore();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    let mounted = true;

    const loadProfile = async () => {
      try {
        const data = await getProfile();
        if (mounted) setProfile(data);
      } catch {
        if (mounted) setProfile(null);
      }
    };

    const handleProfileUpdated = (event: Event) => {
      const nextProfile = (event as CustomEvent<Profile>).detail;
      setProfile(nextProfile);
    };

    void loadProfile();
    window.addEventListener('profile-updated', handleProfileUpdated);
    return () => {
      mounted = false;
      window.removeEventListener('profile-updated', handleProfileUpdated);
    };
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.company_name ||
    user?.email?.split('@')[0] ||
    'Admin Console';
  const roleName = profile?.job_title || user?.user_metadata?.job_title || 'QA Engineer';
  const avatarUrl =
    profile?.avatar_url ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=0D8ABC&color=fff`;

  return (
    <header className="h-14 shrink-0 z-40 border-b border-outline-variant/20 bg-surface/80 backdrop-blur-xl flex items-center justify-between px-6">
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
          <span className="material-symbols-outlined text-[16px] text-on-primary">
            auto_awesome
          </span>
        </div>
        <span className="font-headline font-bold text-sm text-on-surface">
          Mobile Test Generation
        </span>
        <span className="text-[10px] font-label text-on-surface-variant bg-surface-container px-2 py-0.5 rounded-full border border-outline-variant/30">
          v1.2.4
        </span>
      </div>

      <div className="flex items-center flex-1 max-w-xs mx-8">
        <div className="relative w-full">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg">
            search
          </span>
          <input
            type="text"
            placeholder="Tìm kiếm..."
            className="w-full pl-9 pr-4 py-1.5 bg-surface-container-low border border-outline-variant/30 rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={toggleMode}
          title="Toggle theme"
          className="w-8 h-8 rounded-xl border border-outline-variant/30 bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
        >
          <span className="material-symbols-outlined text-[17px]">
            {resolvedMode === 'dark' ? 'dark_mode' : 'light_mode'}
          </span>
        </button>
        <button className="w-8 h-8 rounded-xl border border-outline-variant/20 bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
          <span className="material-symbols-outlined text-[18px]">notifications</span>
        </button>
        <button
          onClick={handleSignOut}
          title="Đăng xuất"
          className="w-8 h-8 rounded-xl border border-outline-variant/20 bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-red-500 transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">logout</span>
        </button>
        <div className="w-px h-5 bg-outline-variant/30" />
        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="flex items-center gap-2 rounded-xl px-2 py-1 text-left transition-colors hover:bg-surface-container-low"
          title="Hồ sơ cá nhân"
        >
          <div className="text-right">
            <p className="text-xs font-bold font-headline leading-none">{displayName}</p>
            <p className="text-[10px] text-on-surface-variant uppercase tracking-widest leading-none mt-0.5">
              {roleName}
            </p>
          </div>
          <div className="w-8 h-8 rounded-full border border-outline-variant/20 overflow-hidden">
            <img
              src={avatarUrl}
              alt="avatar"
              className="w-full h-full object-cover"
            />
          </div>
        </button>
      </div>
    </header>
  );
}

// ---------------------------------------------------------------------------
// Create project dialog
// ---------------------------------------------------------------------------
function CreateProjectDialog({
  onCancel,
  onSubmit,
}: {
  onCancel: () => void;
  onSubmit: (name: string) => Promise<void>;
}) {
  const [value, setValue] = useState('New Project');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const name = value.trim();
    if (!name || submitting) return;
    setSubmitting(true);
    await onSubmit(name).finally(() => setSubmitting(false));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-2xl p-5">
        <h4 className="text-base font-bold font-headline text-on-surface mb-3">Tạo dự án mới</h4>
        <label className="block text-xs text-on-surface-variant mb-1">Tên dự án</label>
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onCancel();
            if (e.key === 'Enter') void handleSubmit();
          }}
          className="w-full rounded-xl border border-outline-variant/30 px-3 py-2 text-sm outline-none focus:border-primary bg-surface-container-low"
          placeholder="Nhập tên dự án..."
        />
        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={onCancel}
            disabled={submitting}
            className="px-3 py-2 rounded-lg text-xs font-bold bg-surface-container-high text-on-surface disabled:opacity-50"
          >
            Hủy
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting || !value.trim()}
            className="px-3 py-2 rounded-lg text-xs font-bold bg-primary text-on-primary disabled:opacity-50"
          >
            {submitting ? 'Đang tạo...' : 'Tạo dự án'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Step → Component mapping
// ---------------------------------------------------------------------------
const STEP_COMPONENTS: Record<StepId, React.ComponentType> = {
  documents: DocumentManagement,
  flows: FlowAnalysis,
  scenarios: TestScenarios,
  export: YamlExport,
};

// ---------------------------------------------------------------------------
// AppShell
// ---------------------------------------------------------------------------
export const AppShell: React.FC = () => {
  const workflow = useWorkflowState();
  const api = useApiActions();
  const { projects, currentProjectId, setCurrentProject, upsertProject } = useAppStore();
  const location = useLocation();
  const isProfileRoute = location.pathname === '/profile';

  const [panelCollapsed, setPanelCollapsed] = useState(() => {
    return localStorage.getItem('project-panel-collapsed') === 'true';
  });
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  function handleToggleCollapse() {
    const next = !panelCollapsed;
    setPanelCollapsed(next);
    localStorage.setItem('project-panel-collapsed', String(next));
  }

  async function handleCreateProject(name: string) {
    const res = await api.createProject(name);
    upsertProject(res.data);
    setCurrentProject(res.data.project_id);
    setShowCreateDialog(false);
  }

  const panelProjects = projects.map((p) => ({ id: p.project_id, name: p.name }));

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-background">
      <AppTopBar />

      <div className="flex flex-1 min-h-0">
        <ProjectPanel
          projects={panelProjects}
          activeProjectId={currentProjectId}
          onSelectProject={setCurrentProject}
          onCreateProject={() => setShowCreateDialog(true)}
          collapsed={panelCollapsed}
          onToggleCollapse={handleToggleCollapse}
        />

        <main className="flex-1 flex flex-col min-w-0 min-h-0">
          <div className="flex-1 overflow-hidden">
            {isProfileRoute ? (
              <ProfilePage />
            ) : (
              (Object.entries(STEP_COMPONENTS) as [StepId, React.ComponentType][]).map(
                ([id, Component]) => (
                  <div
                    key={id}
                    className={workflow.activeStep === id ? 'flex flex-col h-full' : 'hidden'}
                  >
                    <Component />
                  </div>
                ),
              )
            )}
          </div>

          {!isProfileRoute && (
            <WorkflowStepper
              steps={workflow.steps}
              activeStep={workflow.activeStep}
              onStepClick={workflow.setActiveStep}
            />
          )}
        </main>
      </div>

      {showCreateDialog && (
        <CreateProjectDialog
          onCancel={() => setShowCreateDialog(false)}
          onSubmit={handleCreateProject}
        />
      )}
    </div>
  );
};
