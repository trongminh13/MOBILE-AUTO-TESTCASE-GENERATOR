import React, { useState } from 'react';
import { TopBar } from '@/components/layout/TopBar';

const MOCK_FLOW_TREE = [
  {
    feature_id: "feat_login",
    feature_name: "Login",
    flows: [
      { id: "flow_login_email", name: "Login with Email" },
      { id: "flow_login_sso", name: "Social Login (Google)" }
    ]
  },
  {
    feature_id: "feat_add_expense",
    feature_name: "Add Expense",
    flows: [
      { id: "flow_expense_manual", name: "Manual Expense Entry" }
    ]
  }
];

const MOCK_SCENARIOS: Record<string, any[]> = {
  "flow_login_email": [
    {
      id: "TC_LOGIN_001",
      name: "Login success",
      type: "Happy",
      description: "Valid registered email and correct password."
    },
    {
      id: "TC_LOGIN_002",
      name: "Wrong password",
      type: "Negative",
      description: "Correct email, but wrong password."
    },
    {
      id: "TC_LOGIN_003",
      name: "Unregistered email",
      type: "Negative",
      description: "Input an email that does not exist in the database."
    },
    {
      id: "TC_LOGIN_004",
      name: "Empty fields",
      type: "Edge",
      description: "Tap login button without entering email or password."
    }
  ],
  "flow_expense_manual": [
    {
       id: "TC_EXP_001",
       name: "Add expense success",
       type: "Happy",
       description: "Input valid amount > 0, select valid category."
    },
    {
       id: "TC_EXP_002",
       name: "Zero amount",
       type: "Edge",
       description: "Input amount exactly 0."
    }
  ]
};

const getTypeStyles = (type: string) => {
  switch (type.toLowerCase()) {
    case 'happy': return 'bg-primary/10 text-primary border-primary/20';
    case 'negative': return 'bg-error-container text-on-error-container border-error/20';
    case 'edge': return 'bg-tertiary-container text-on-tertiary-container border-tertiary/20';
    default: return 'bg-surface-container-highest text-on-surface-variant border-outline-variant/30';
  }
};

export const TestScenarios: React.FC = () => {
  const [selectedFlow, setSelectedFlow] = useState<string | null>("flow_login_email");

  const renderTree = () => {
    return MOCK_FLOW_TREE.map(feature => (
      <div key={feature.feature_id} className="mb-4">
        <div className="flex items-center gap-2 mb-2 text-on-surface-variant font-bold text-[11px] tracking-widest uppercase">
          <span className="material-symbols-outlined text-[14px]">view_module</span>
          {feature.feature_name}
        </div>
        <div className="pl-3 flex flex-col gap-1 border-l border-outline-variant/30 ml-2">
          {feature.flows.map(flow => {
            const isActive = selectedFlow === flow.id;
            return (
              <button 
                key={flow.id}
                onClick={() => setSelectedFlow(flow.id)}
                className={`flex items-center text-left py-1.5 px-3 rounded-lg text-xs font-medium transition-all ${
                  isActive 
                    ? 'bg-secondary/10 text-secondary font-bold' 
                    : 'text-on-surface hover:bg-surface-container-highest'
                }`}
              >
                <div className={`w-1.5 h-1.5 rounded-full mr-2 shrink-0 ${isActive ? 'bg-secondary' : 'bg-outline-variant/50'}`}></div>
                <span className="truncate">{flow.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    ));
  };

  const currentScenarios = selectedFlow ? MOCK_SCENARIOS[selectedFlow] || [] : [];
  const currentFlowData = MOCK_FLOW_TREE.flatMap(f => f.flows).find(f => f.id === selectedFlow);

  return (
    <>
      <TopBar userName="Agent 2 System" userRole="QA Logic Architect" />
      
      <div className="pt-20 px-6 pb-6 h-screen flex flex-col overflow-hidden">
        <div className="mb-6 flex justify-between items-end shrink-0">
          <div>
            <h1 className="text-2xl font-extrabold text-on-surface font-headline tracking-tight mb-1">Test Scenarios Design</h1>
            <p className="text-sm text-on-surface-variant">Agent 2: Generate QA logic (Happy, Negative, Edge) strictly bound to User Flows.</p>
          </div>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 bg-surface-container-highest hover:bg-surface-dim transition-colors rounded-lg border border-outline-variant/20 text-xs font-bold font-headline flex items-center gap-1">
               <span className="material-symbols-outlined text-sm">tune</span> Settings
            </button>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-secondary-fixed text-on-secondary-fixed-variant rounded-full text-[10px] font-bold uppercase tracking-widest">
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
              Ready
            </div>
          </div>
        </div>

        <div className="flex-1 flex gap-6 overflow-hidden min-h-0">
          
          {/* Left Panel: Flow Selector (25%) */}
          <div className="w-[25%] flex flex-col bg-surface-container-lowest rounded-xl border border-outline-variant/20 shadow-sm overflow-hidden shrink-0">
            <div className="px-4 py-3 bg-surface-container-low border-b border-outline-variant/20 flex justify-between items-center">
              <span className="text-xs font-bold font-headline uppercase tracking-wide text-on-surface">Flow Selector</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
              {renderTree()}
            </div>
          </div>

          {/* Right Panel: Scenario Board (75%) */}
          <div className="w-[75%] flex flex-col bg-surface-container-lowest rounded-xl border border-outline-variant/20 shadow-sm overflow-hidden min-h-0">
            <div className="px-6 py-4 bg-surface-container-low border-b border-outline-variant/20 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-secondary text-2xl">checklist</span>
                <div>
                  <h2 className="text-sm text-on-surface-variant uppercase tracking-widest font-bold text-[10px] mb-0.5">Scenario Board • Scope</h2>
                  <div className="flex items-center gap-2">
                     <span className="text-lg font-bold font-headline text-on-surface leading-tight">
                       {currentFlowData ? `Flow: ${currentFlowData.name}` : 'Select a flow'}
                     </span>
                     <span className="text-[10px] font-mono bg-surface-container-highest px-2 py-0.5 rounded text-on-surface-variant font-bold">{selectedFlow}</span>
                  </div>
                </div>
              </div>
              <button disabled={!selectedFlow} className="px-3 py-1.5 bg-secondary text-white rounded shadow-sm hover:opacity-90 transition-opacity text-[11px] font-bold font-headline flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed">
                 <span className="material-symbols-outlined text-[14px]">auto_fix_high</span> Auto-Generate Scenarios
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 bg-surface-container-lowest custom-scrollbar">
              {selectedFlow === null ? (
                <div className="h-full flex flex-col items-center justify-center opacity-40">
                  <span className="material-symbols-outlined text-6xl mb-4">account_tree</span>
                  <p className="text-sm font-medium">Select a user flow from the sidebar to view or design its test scenarios.</p>
                </div>
              ) : currentScenarios.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center opacity-40">
                  <span className="material-symbols-outlined text-4xl mb-3 text-on-surface-variant">hourglass_empty</span>
                  <p className="text-sm font-medium">No scenarios generated for this flow.</p>
                </div>
              ) : (
                <div className="w-full border border-outline-variant/20 rounded-xl overflow-hidden shadow-sm">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-surface-container-low border-b border-outline-variant/20">
                      <tr>
                        <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant w-[15%]">ID</th>
                        <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant w-[25%]">Scenario Name</th>
                        <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant w-[10%]">Type</th>
                        <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant w-[50%]">Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentScenarios.map((scenario, idx) => (
                        <tr key={scenario.id} className={`hover:bg-surface-container-highest transition-colors ${idx !== currentScenarios.length - 1 ? 'border-b border-outline-variant/10' : ''}`}>
                          <td className="px-4 py-3 align-top">
                            <span className="font-mono text-[11px] font-bold text-on-surface">{scenario.id}</span>
                          </td>
                          <td className="px-4 py-3 align-top">
                            <span className="text-[12px] font-semibold text-on-surface">{scenario.name}</span>
                          </td>
                          <td className="px-4 py-3 align-top">
                            <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${getTypeStyles(scenario.type)}`}>
                              {scenario.type}
                            </span>
                          </td>
                          <td className="px-4 py-3 align-top">
                            <p className="text-[11px] text-on-surface-variant leading-relaxed">{scenario.description}</p>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
