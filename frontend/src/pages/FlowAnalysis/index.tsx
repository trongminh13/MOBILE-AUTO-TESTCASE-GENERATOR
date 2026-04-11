import React, { useState } from 'react';
import { TopBar } from '@/components/layout/TopBar';

const MOCK_FEATURE_TREE = [
  {
    id: "domain_auth",
    name: "Authentication",
    icon: "security",
    features: [
      { id: "feat_login", name: "Login" },
      { id: "feat_register", name: "Register" }
    ]
  },
  {
    id: "domain_expense",
    name: "Expense Management",
    icon: "account_balance_wallet",
    features: [
      { id: "feat_add_expense", name: "Add Expense" },
      { id: "feat_edit_expense", name: "Edit Expense" }
    ]
  },
  {
    id: "domain_analytics",
    name: "Analytics & Reports",
    icon: "insights",
    features: []
  }
];

const MOCK_FLOWS: Record<string, any[]> = {
  "feat_login": [
    {
      flow_id: "flow_login_happy",
      type: "main",
      name: "Login with Email",
      steps: [
        "Open application",
        "Navigate to login screen",
        "Enter registered email address",
        "Enter correct password",
        "Tap 'Login' button",
        "View Home/Dashboard screen"
      ]
    },
    {
      flow_id: "flow_login_sso",
      type: "alternate",
      name: "Social Login (Google SSO)",
      steps: [
        "Open application",
        "Navigate to login screen",
        "Tap 'Continue with Google' button",
        "Select Google account in the native system popup",
        "View Home/Dashboard screen"
      ]
    }
  ],
  "feat_add_expense": [
    {
      flow_id: "flow_expense_manual",
      type: "main",
      name: "Manual Expense Entry",
      steps: [
        "From Dashboard, tap '+' floating button",
        "Select 'Add Expense'",
        "Enter amount",
        "Select Category from dropdown",
        "Enter optional note",
        "Tap 'Save'",
        "View updated transaction list"
      ]
    }
  ]
};

export const FlowAnalysis: React.FC = () => {
  const [selectedFeature, setSelectedFeature] = useState<string | null>("feat_login");

  const renderTree = () => {
    return MOCK_FEATURE_TREE.map(domain => (
      <div key={domain.id} className="mb-4">
        <div className="flex items-center gap-2 mb-2 text-on-surface-variant font-semibold text-xs tracking-widest uppercase">
          <span className="material-symbols-outlined text-sm">{domain.icon}</span>
          {domain.name}
        </div>
        <div className="pl-4 flex flex-col gap-1 border-l-2 border-outline-variant/30 ml-2">
          {domain.features.length === 0 ? (
            <span className="text-[10px] text-on-surface-variant italic py-1 pl-2">No features mapped</span>
          ) : (
            domain.features.map(feat => {
              const isActive = selectedFeature === feat.id;
              return (
                <button 
                  key={feat.id}
                  onClick={() => setSelectedFeature(feat.id)}
                  className={`flex items-center text-left py-1.5 px-3 rounded-lg text-xs font-medium transition-all ${
                    isActive 
                      ? 'bg-primary/10 text-primary font-bold' 
                      : 'text-on-surface hover:bg-surface-container-highest'
                  }`}
                >
                  <span className={`material-symbols-outlined text-sm mr-2 ${isActive ? 'text-primary' : 'text-on-surface-variant opacity-60'}`}>
                    account_tree
                  </span>
                  {feat.name}
                </button>
              );
            })
          )}
        </div>
      </div>
    ));
  };

  const currentFlows = selectedFeature ? MOCK_FLOWS[selectedFeature] || [] : [];

  return (
    <>
      <TopBar userName="Agent 1 System" userRole="UX Normalizer" />
      
      <div className="pt-20 px-6 pb-6 h-screen flex flex-col overflow-hidden">
        <div className="mb-6 flex justify-between items-end shrink-0">
          <div>
            <h1 className="text-2xl font-extrabold text-on-surface font-headline tracking-tight mb-1">Feature User Flows</h1>
            <p className="text-sm text-on-surface-variant">Agent 1: Extract and normalize deterministic user behaviors from PRDs.</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-primary-fixed text-on-primary-fixed-variant rounded-full text-[10px] font-bold uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            Sync Active
          </div>
        </div>

        <div className="flex-1 flex gap-6 overflow-hidden">
          
          {/* Left Panel: Feature Tree (25%) */}
          <div className="w-[25%] flex flex-col bg-surface-container-lowest rounded-xl border border-outline-variant/20 shadow-sm overflow-hidden shrink-0">
            <div className="px-4 py-3 bg-surface-container-low border-b border-outline-variant/20 flex justify-between items-center">
              <span className="text-xs font-bold font-headline uppercase tracking-wide text-on-surface">Features Hierarchy</span>
            </div>
            <div className="overflow-y-auto p-4 custom-scrollbar">
              {renderTree()}
            </div>
          </div>

          {/* Right Panel: Flow Cards Visualization (75%) */}
          <div className="w-[75%] flex flex-col bg-surface-container-lowest rounded-xl border border-outline-variant/20 shadow-sm overflow-hidden min-h-0">
            <div className="px-6 py-4 bg-surface-container-low border-b border-outline-variant/20 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-2xl">route</span>
                <div>
                  <h2 className="text-lg font-bold font-headline text-on-surface leading-tight">
                    {selectedFeature ? MOCK_FEATURE_TREE.flatMap(d => d.features).find(f => f.id === selectedFeature)?.name : 'Select a feature'}
                  </h2>
                  <span className="text-[10px] text-on-surface-variant uppercase tracking-widest">Extracted Flows ({currentFlows.length})</span>
                </div>
              </div>
              <button className="px-3 py-1.5 bg-surface-container-highest hover:bg-surface-dim transition-colors rounded border border-outline-variant/20 text-[10px] font-bold font-headline flex items-center gap-1">
                 <span className="material-symbols-outlined text-sm">download</span> JSON
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 bg-surface-container-lowest custom-scrollbar">
              {selectedFeature === null ? (
                <div className="h-full flex flex-col items-center justify-center opacity-40">
                  <span className="material-symbols-outlined text-6xl mb-4">account_tree</span>
                  <p className="text-sm font-medium">Select a feature from the left sidebar to view its parsed user flows.</p>
                </div>
              ) : currentFlows.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center opacity-40">
                  <span className="material-symbols-outlined text-4xl mb-3 text-on-surface-variant">hourglass_empty</span>
                  <p className="text-sm font-medium">No flows extracted for this feature yet or agent is still processing.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {currentFlows.map(flow => (
                    <div key={flow.flow_id} className="flex flex-col bg-surface-container-low border border-outline-variant/30 rounded-xl shadow-sm hover:shadow-md hover:border-primary/30 transition-all overflow-hidden group">
                      <div className="px-4 py-3 bg-surface border-b border-outline-variant/10 flex justify-between items-center">
                         <div className="flex items-center gap-2">
                           <span className={`material-symbols-outlined text-base ${flow.type === 'main' ? 'text-primary' : 'text-secondary'}`}>
                             {flow.type === 'main' ? 'flag' : 'alt_route'}
                           </span>
                           <h3 className="text-sm font-bold text-on-surface truncate">{flow.name}</h3>
                         </div>
                         <span className="text-[9px] px-1.5 py-0.5 bg-surface-container-highest rounded text-on-surface-variant font-mono uppercase font-bold tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                           {flow.flow_id}
                         </span>
                      </div>
                      <div className="p-4 flex-1">
                        <p className="text-[10px] uppercase font-bold text-on-surface-variant tracking-wider mb-3">User Steps</p>
                        <ol className="space-y-3 relative before:absolute before:inset-y-0 before:left-[11px] before:w-px before:bg-outline-variant/30 ml-1">
                          {flow.steps.map((step: string, sIdx: number) => (
                            <li key={sIdx} className="relative pl-7 text-[11px] text-on-surface leading-snug">
                              <span className="absolute left-0 top-0.5 w-[22px] h-[22px] flex items-center justify-center bg-surface-container-highest text-on-surface-variant rounded-full text-[9px] font-bold border-2 border-surface-container-low ring-1 ring-outline-variant/20">
                                {sIdx + 1}
                              </span>
                              {step}
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
