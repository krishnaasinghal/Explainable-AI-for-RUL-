import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Activity, Database, BarChart2, BookOpen, AlertCircle, FileText, Share2, Server, DatabaseZap } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export const Sidebar: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { backendStatus, modelStatus } = useAppContext();

  const navItems = [
    { to: '/dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { to: '/engine-analysis', icon: <Activity size={20} />, label: 'Engine Analysis' },
    { to: '/sensor-analytics', icon: <BarChart2 size={20} />, label: 'Sensor Analytics' },
    { to: '/explainability', icon: <Share2 size={20} />, label: 'Explainability' },
    { to: '/dataset-explorer', icon: <Database size={20} />, label: 'Dataset Explorer' },
    { to: '/model-performance', icon: <FileText size={20} />, label: 'Model Performance' },
    { to: '/methodology', icon: <BookOpen size={20} />, label: 'Methodology' },
  ];

  return (
    <aside 
      className={`fixed top-0 left-0 h-screen bg-slate-950 border-r border-slate-800 transition-all duration-300 z-50 flex flex-col ${isExpanded ? 'w-64' : 'w-16'}`}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      <div className="h-16 flex items-center px-4 border-b border-slate-800 overflow-hidden shrink-0">
        <Activity className="text-cyan-500 shrink-0" size={24} />
        {isExpanded && (
          <div className="ml-3 whitespace-nowrap">
            <h1 className="text-lg font-bold text-slate-100 tracking-wider">AIRGUARD AI</h1>
            <p className="text-[10px] text-cyan-500 uppercase tracking-widest">Explainable Engine Intelligence</p>
          </div>
        )}
      </div>

      <nav className="flex-1 py-4 flex flex-col gap-2 overflow-y-auto overflow-x-hidden">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `
              flex items-center px-4 py-3 mx-2 rounded-lg transition-colors
              ${isActive ? 'bg-cyan-950/50 text-cyan-400' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}
            `}
            title={!isExpanded ? item.label : undefined}
          >
            <div className="shrink-0">{item.icon}</div>
            {isExpanded && <span className="ml-3 whitespace-nowrap font-medium">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800 space-y-3 overflow-hidden shrink-0">
        <div className="flex items-center" title="Backend Status">
          <Server size={16} className={backendStatus === 'connected' ? 'text-emerald-500' : 'text-red-500'} />
          {isExpanded && <span className="ml-2 text-xs text-slate-400 whitespace-nowrap">Backend {backendStatus}</span>}
        </div>
        <div className="flex items-center" title="Model Status">
          <DatabaseZap size={16} className={modelStatus === 'loaded' ? 'text-emerald-500' : 'text-red-500'} />
          {isExpanded && <span className="ml-2 text-xs text-slate-400 whitespace-nowrap">Model {modelStatus}</span>}
        </div>
      </div>
    </aside>
  );
};
export default Sidebar;
