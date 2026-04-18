import React, { useState } from 'react';
import { TopBar } from '@/components/layout/TopBar';

const yamlFiles = [
  { name: 'login_flow.yaml', meta: '2 giờ trước • 1.2 KB' },
  { name: 'checkout_process.yaml', meta: 'Đang chọn • 3.5 KB', active: true },
  { name: 'user_profile_edit.yaml', meta: 'Hôm qua • 0.8 KB' },
];

const promptFiles = [
  { name: 'legacy_v2_schema.txt', size: '1.8 KB' },
  { name: 'ios_accessibility_id.md', size: '3.2 KB' },
];

export const YamlExport: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <TopBar userName="Alex Nguyen" userRole="Lead Architect" />

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="app-panel w-full max-w-2xl h-[70vh] flex flex-col overflow-hidden animate-fade-up">
            <div className="px-6 py-4 border-b border-outline-variant/20 flex justify-between items-center bg-surface-container-low">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-xl">description</span>
                <div>
                  <h4 className="text-sm font-bold font-headline">system_context.md</h4>
                  <p className="text-[10px] text-on-surface-variant font-label uppercase tracking-widest">Preview Mode</p>
                </div>
              </div>
              <button
                className="p-2 hover:bg-error/10 hover:text-error rounded-full transition-colors"
                onClick={() => setIsModalOpen(false)}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex-1 p-8 overflow-y-auto custom-scrollbar font-mono text-sm leading-relaxed text-on-surface-variant">
              <p className="text-primary font-bold mb-4"># Architecture Guidelines</p>
              <p>This document outlines the core principles for YAML script generation within the Mobile Test Generation framework.</p>
              <h2 className="text-lg font-bold mt-6 mb-2 text-on-surface">1. Modular Structure</h2>
              <p>Every script must include a header section containing `name`, `version`, and `description`. Use comments to define execution blocks clearly.</p>
              <h2 className="text-lg font-bold mt-6 mb-2 text-on-surface">2. Selector Strategy</h2>
              <ul className="list-disc ml-4 space-y-2 mt-2">
                <li>Primary: `accessibility_id`</li>
                <li>Secondary: `id` (platform specific)</li>
                <li>Tertiary: `xpath`</li>
              </ul>
            </div>
            <div className="p-4 bg-surface-container-low border-t border-outline-variant/20 flex justify-end gap-3">
              <button
                className="px-4 py-2 text-xs font-bold font-headline text-on-surface-variant hover:bg-surface-container-highest rounded-lg transition-colors"
                onClick={() => setIsModalOpen(false)}
              >
                Đóng
              </button>
              <button className="px-4 py-2 text-xs font-bold font-headline bg-primary text-on-primary rounded-lg hover:opacity-90 transition-opacity">
                Lưu thay đổi
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="pt-20 px-6 pb-6 min-h-screen flex flex-col gap-6 overflow-hidden animate-fade-up">
        <div className="flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-2xl font-extrabold text-on-surface font-headline tracking-tight">Xuất kịch bản YAML</h2>
            <p className="text-sm text-on-surface-variant mt-1">
              Quản lý, xem trước và tải xuống các file YAML đã được khởi tạo.
            </p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-xl text-xs font-bold hover:bg-primary/20 transition-all">
            <span className="material-symbols-outlined text-lg">folder_zip</span>
            Download All (ZIP)
          </button>
        </div>

        <div className="flex-1 flex gap-6 overflow-hidden min-h-0">
          <div className="w-[30%] flex flex-col app-panel overflow-hidden">
            <div className="px-5 py-4 bg-surface-container flex justify-between items-center shrink-0 border-b border-outline-variant/20">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-xl">archive</span>
                <span className="text-xs font-bold font-headline uppercase tracking-wider">Thư viện YAML</span>
              </div>
              <span className="text-[10px] font-bold text-on-surface-variant opacity-70">3 FILES</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-3">
              {yamlFiles.map((file) => (
                <div
                  key={file.name}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    file.active
                      ? 'bg-primary/10 border-primary/35 ring-1 ring-primary/25'
                      : 'bg-surface-container-lowest border-outline-variant/20 hover:border-primary/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                        file.active ? 'bg-primary text-on-primary' : 'bg-primary/10 text-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-lg">description</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className={`text-xs font-bold truncate ${file.active ? 'text-primary' : 'text-on-surface'}`}>{file.name}</h4>
                      <p className="text-[10px] text-on-surface-variant">{file.meta}</p>
                    </div>
                    <span className={`material-symbols-outlined text-xl ${file.active ? 'text-primary' : 'text-on-surface-variant'}`}>
                      {file.active ? 'check_circle' : 'chevron_right'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-outline-variant/20">
              <button className="w-full py-2.5 bg-surface-container-highest text-on-surface text-xs font-bold rounded-xl hover:bg-surface-dim transition-colors flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-lg">add</span>
                Khởi tạo File mới
              </button>
            </div>
          </div>

          <div className="w-[40%] flex flex-col rounded-2xl overflow-hidden border border-outline-variant/30 bg-surface-container-lowest text-on-surface shadow-xl">
            <div className="px-5 py-3 bg-surface-container-low border-b border-outline-variant/20 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
                </div>
                <span className="text-[10px] font-mono text-on-surface-variant ml-2">checkout_process.yaml — Preview</span>
              </div>
              <button className="text-[10px] font-bold text-primary hover:text-on-surface transition-colors flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm">content_copy</span>
                COPY
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 font-mono text-[12px] leading-relaxed custom-scrollbar text-on-surface relative">
              <div className="absolute left-0 top-0 bottom-0 w-10 bg-surface-container text-on-surface-variant/60 text-right pr-2 py-6 select-none border-r border-outline-variant/20">
                1<br />2<br />3<br />4<br />5<br />6<br />7<br />8<br />9<br />10<br />11<br />12<br />13<br />14<br />15<br />16
              </div>
              <div className="pl-8">
                <div className="mb-1"><span className="text-primary">name</span><span className="text-on-surface">:</span> <span className="text-tertiary">Automated Checkout Test</span></div>
                <div className="mb-1"><span className="text-primary">description</span><span className="text-on-surface">:</span> <span className="text-tertiary">End-to-end testing for mobile flow</span></div>
                <div className="mb-1"><span className="text-primary">version</span><span className="text-on-surface">:</span> <span className="text-secondary">1.0.2</span></div>
                <div className="text-[#6A9955] my-2"># Main execution block</div>
                <div className="mb-1"><span className="text-primary">steps</span><span className="text-on-surface">:</span></div>
                <div className="pl-4">
                  <div className="mb-1"><span className="text-on-surface">- </span><span className="text-primary">action</span><span className="text-on-surface">:</span> <span className="text-tertiary">launch_app</span></div>
                  <div className="mb-1"><span className="text-primary">package</span><span className="text-on-surface">:</span> <span className="text-tertiary">com.automobile.v3</span></div>
                  <div className="mb-1 mt-3"><span className="text-on-surface">- </span><span className="text-primary">action</span><span className="text-on-surface">:</span> <span className="text-tertiary">click</span></div>
                  <div className="mb-1"><span className="text-primary">target</span><span className="text-on-surface">:</span> <span className="text-tertiary">id/btn_add_to_cart</span></div>
                  <div className="mb-1 mt-3"><span className="text-on-surface">- </span><span className="text-primary">action</span><span className="text-on-surface">:</span> <span className="text-tertiary">input</span></div>
                  <div className="mb-1"><span className="text-primary">target</span><span className="text-on-surface">:</span> <span className="text-tertiary">id/input_promo_code</span></div>
                  <div className="mb-1"><span className="text-primary">value</span><span className="text-on-surface">:</span> <span className="text-tertiary">"SAVE50"</span></div>
                  <div className="mb-1 mt-3"><span className="text-on-surface">- </span><span className="text-primary">action</span><span className="text-on-surface">:</span> <span className="text-tertiary">assert_visible</span></div>
                  <div className="mb-1"><span className="text-primary">target</span><span className="text-on-surface">:</span> <span className="text-tertiary">text/Discount Applied</span></div>
                </div>
              </div>
            </div>
            <div className="p-3 bg-surface-container-low border-t border-outline-variant/20 flex gap-2 shrink-0">
              <button className="flex-1 py-2.5 bg-surface-container-high text-on-surface-variant rounded-xl text-[10px] font-bold font-headline hover:bg-surface-container-highest transition-colors">
                Edit in Studio
              </button>
              <button className="flex-1 py-2.5 bg-primary text-on-primary rounded-xl text-[10px] font-bold font-headline hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-sm">download</span>
                Download Single File
              </button>
            </div>
          </div>

          <div className="w-[30%] flex flex-col app-panel overflow-hidden">
            <div className="px-5 py-4 bg-surface-container-high border-b border-outline-variant/20 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-tertiary text-xl">settings</span>
                <span className="text-xs font-bold font-headline uppercase tracking-wider">System Prompts</span>
              </div>
              <button className="p-1 hover:bg-surface-container-highest rounded transition-colors">
                <span className="material-symbols-outlined text-on-surface-variant text-xl">add_circle</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar flex flex-col gap-6">
              <div>
                <h5 className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-3 opacity-70">Active Profile</h5>
                <div
                  className="group p-4 bg-surface-container-lowest rounded-xl cursor-pointer border border-primary/30 hover:ring-2 hover:ring-primary/25 transition-all shadow-sm"
                  onClick={() => setIsModalOpen(true)}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-bold font-headline text-primary">system_context.md</span>
                    <span className="material-symbols-outlined text-primary text-base">check_circle</span>
                  </div>
                  <p className="text-[10px] text-on-surface-variant line-clamp-3 leading-relaxed italic">
                    "You are an expert test automation engineer. Generate clean, modular YAML scripts for mobile UI testing..."
                  </p>
                </div>
              </div>
              <div className="flex-1">
                <h5 className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-3 opacity-70">Library</h5>
                <div className="space-y-2">
                  {promptFiles.map((file) => (
                    <div
                      key={file.name}
                      className="flex items-center justify-between p-3 rounded-xl border border-outline-variant/25 bg-surface-container-lowest hover:bg-surface-container-low hover:border-primary/35 transition-all cursor-pointer group"
                      onClick={() => setIsModalOpen(true)}
                    >
                      <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined text-on-surface-variant text-xl group-hover:text-primary">description</span>
                        <span className="text-[11px] font-medium">{file.name}</span>
                      </div>
                      <span className="text-[9px] text-on-surface-variant font-mono">{file.size}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border-2 border-dashed border-outline-variant/35 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 hover:bg-surface-container-highest transition-colors group cursor-pointer">
                <span className="material-symbols-outlined text-primary/45 text-3xl group-hover:scale-110 transition-transform">cloud_upload</span>
                <p className="text-[10px] font-bold text-on-surface-variant text-center uppercase tracking-wide">
                  Tải lên Prompt mới
                  <br />
                  <span className="opacity-50 font-normal lowercase">.txt, .md only</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="h-24 rounded-2xl flex flex-col shadow-xl relative overflow-hidden shrink-0 border border-outline-variant/30 bg-surface-container-low text-on-surface">
          <div className="px-4 py-2 bg-surface-container flex justify-between items-center shrink-0 border-b border-outline-variant/20">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5 mr-2">
                <div className="w-2 h-2 rounded-full bg-[#FF5F56]/60" />
                <div className="w-2 h-2 rounded-full bg-[#FFBD2E]/60" />
                <div className="w-2 h-2 rounded-full bg-[#27C93F]/60" />
              </div>
              <span className="text-[9px] font-mono text-on-surface-variant uppercase tracking-widest font-bold">Live Execution Log</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <span className="text-[9px] font-mono text-on-surface-variant/85">YAML_GEN_AGENT_ACTIVE</span>
            </div>
          </div>
          <div className="flex-1 p-3 font-mono text-[10px] leading-relaxed overflow-y-auto custom-scrollbar text-on-surface-variant">
            <div className="flex gap-2 mb-0.5"><span className="opacity-40">[14:45:12]</span> <span className="text-on-surface">checkout_process.yaml generated successfully.</span></div>
            <div className="flex gap-2 mb-0.5"><span className="opacity-40">[14:45:12]</span> <span className="text-secondary">Linting: No syntax errors found (YAML 1.2).</span></div>
            <div className="flex gap-2"><span className="opacity-40">[14:45:13]</span> <span>Awaiting user action: Export or Edit.</span></div>
          </div>
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-primary/8 via-transparent to-transparent" />
        </div>
      </div>
    </>
  );
};
