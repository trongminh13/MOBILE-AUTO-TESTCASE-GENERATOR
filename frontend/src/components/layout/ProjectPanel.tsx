import React from 'react';

export interface Project {
  id: string;
  name: string;
}

interface ProjectPanelProps {
  projects: Project[];
  activeProjectId: string | null;
  onSelectProject: (id: string) => void;
  onCreateProject: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const DOT_COLORS = ['bg-primary', 'bg-secondary', 'bg-tertiary', 'bg-warning', 'bg-error'];

export const ProjectPanel: React.FC<ProjectPanelProps> = ({
  projects,
  activeProjectId,
  onSelectProject,
  onCreateProject,
  collapsed,
  onToggleCollapse,
}) => {
  return (
    <div
      className={`
        flex flex-col border-r border-outline-variant/20
        bg-surface-container-lowest transition-all duration-200 shrink-0
        ${collapsed ? 'w-12' : 'w-56'}
      `}
    >
      {/* Header */}
      <div
        className={`flex items-center border-b border-outline-variant/20 shrink-0 ${collapsed ? 'justify-center h-12' : 'justify-between px-3 h-12'}`}
      >
        {!collapsed && (
          <span className="text-[10px] font-bold font-headline text-on-surface-variant uppercase tracking-widest">
            Dự án
          </span>
        )}
        <button
          onClick={onCreateProject}
          title="Tạo dự án mới"
          className="w-7 h-7 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
        </button>
      </div>

      {/* Project list */}
      <div className="flex-1 overflow-y-auto custom-scrollbar py-2 px-2 min-h-0">
        {projects.map((project, idx) => {
          const dotColor = DOT_COLORS[idx % DOT_COLORS.length];
          const isActive = project.id === activeProjectId;

          if (collapsed) {
            return (
              <div
                key={project.id}
                title={project.name}
                onClick={() => onSelectProject(project.id)}
                className="flex items-center justify-center py-2.5 cursor-pointer"
              >
                <div
                  className={`w-2.5 h-2.5 rounded-full ${dotColor} transition-all ${
                    isActive
                      ? 'scale-125 ring-2 ring-primary/30 ring-offset-1 ring-offset-surface-container-lowest'
                      : 'opacity-60'
                  }`}
                />
              </div>
            );
          }

          return (
            <div
              key={project.id}
              onClick={() => onSelectProject(project.id)}
              className={`
                flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors
                ${
                  isActive
                    ? 'bg-surface-container-high text-on-surface text-xs font-semibold'
                    : 'text-on-surface-variant text-xs hover:bg-surface-container hover:text-on-surface'
                }
              `}
            >
              <div className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
              <span className="truncate leading-tight">{project.name}</span>
            </div>
          );
        })}

        {!collapsed && (
          <>
            <div className="my-2 mx-1 border-t border-outline-variant/20" />
            <button
              onClick={onCreateProject}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-[14px]">add</span>
              <span>Tạo dự án mới</span>
            </button>
          </>
        )}
      </div>

      {/* Footer toggle */}
      <div className="border-t border-outline-variant/20 p-2 shrink-0">
        <button
          onClick={onToggleCollapse}
          title={collapsed ? 'Mở rộng' : 'Thu gọn'}
          className={`
            w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs
            text-on-surface-variant hover:bg-surface-container transition-colors
            ${collapsed ? 'justify-center' : ''}
          `}
        >
          <span className="material-symbols-outlined text-[16px]">
            {collapsed ? 'chevron_right' : 'chevron_left'}
          </span>
          {!collapsed && <span>Thu gọn</span>}
        </button>
      </div>
    </div>
  );
};
