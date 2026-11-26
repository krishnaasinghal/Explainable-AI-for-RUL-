const fs = require('fs');
const path = require('path');

const root = 'c:\\Users\\Krishna Singhal\\Desktop\\Aircraft\\frontend';

function ensureDir(dir) {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
}

const files = {
  'package.json': `{
  "name": "aircraft-frontend",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "lint": "eslint .",
    "preview": "vite preview"
  },
  "dependencies": {
    "lucide-react": "^0.344.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.3",
    "recharts": "^2.12.2"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.0.0",
    "@types/react": "^18.2.64",
    "@types/react-dom": "^18.2.21",
    "@vitejs/plugin-react": "^4.2.1",
    "autoprefixer": "^10.4.18",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.2.2",
    "vite": "^5.1.6"
  }
}`,
  'vite.config.ts': `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
`,
  'tsconfig.json': `{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
`,
  'tsconfig.app.json': `{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "composite": true,
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
`,
  'tsconfig.node.json': `{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true
  },
  "include": ["vite.config.ts"]
}
`,
  'index.html': `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>AIRGUARD AI</title>
  </head>
  <body class="bg-slate-950 text-slate-100">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`,
  '.env': `VITE_API_URL=http://localhost:8000
`,
  'src/vite-env.d.ts': `/// <reference types="vite/client" />
`,
  'src/index.css': `@import "tailwindcss";

@theme {
  --color-primary: #06b6d4;
  --color-primary-dark: #0891b2;
}

body {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* Scrollbar */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
::-webkit-scrollbar-track {
  background: #0f172a; 
}
::-webkit-scrollbar-thumb {
  background: #334155; 
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: #475569; 
}
`,
  'src/main.tsx': `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { AppProvider } from './context/AppContext.tsx'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </React.StrictMode>,
)
`,
  'src/App.tsx': `import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import EngineAnalysis from './pages/EngineAnalysis';
import SensorAnalytics from './pages/SensorAnalytics';
import Explainability from './pages/Explainability';
import DatasetExplorer from './pages/DatasetExplorer';
import ModelPerformance from './pages/ModelPerformance';
import Methodology from './pages/Methodology';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="engine-analysis" element={<EngineAnalysis />} />
          <Route path="sensor-analytics" element={<SensorAnalytics />} />
          <Route path="explainability" element={<Explainability />} />
          <Route path="dataset-explorer" element={<DatasetExplorer />} />
          <Route path="model-performance" element={<ModelPerformance />} />
          <Route path="methodology" element={<Methodology />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App;
`,
  'src/context/AppContext.tsx': `import React, { createContext, useContext, useState, useEffect } from 'react';
import { checkHealth } from '../services/api';

interface AppContextType {
  selectedDataset: string;
  setSelectedDataset: (id: string) => void;
  selectedEngine: string | null;
  setSelectedEngine: (id: string | null) => void;
  backendStatus: 'connected' | 'disconnected' | 'checking';
  modelStatus: 'loaded' | 'error' | 'checking';
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [selectedDataset, setSelectedDataset] = useState<string>('FD001');
  const [selectedEngine, setSelectedEngine] = useState<string | null>(null);
  const [backendStatus, setBackendStatus] = useState<'connected' | 'disconnected' | 'checking'>('checking');
  const [modelStatus, setModelStatus] = useState<'loaded' | 'error' | 'checking'>('checking');

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await checkHealth();
        if (res.status === 'ok') {
          setBackendStatus('connected');
          setModelStatus('loaded');
        } else {
          setBackendStatus('connected');
          setModelStatus('error');
        }
      } catch (err) {
        setBackendStatus('disconnected');
        setModelStatus('error');
      }
    };
    checkStatus();
    const interval = setInterval(checkStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <AppContext.Provider value={{
      selectedDataset, setSelectedDataset,
      selectedEngine, setSelectedEngine,
      backendStatus, modelStatus
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
`,
  'src/services/api.ts': `const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(\`\${API_BASE}\${endpoint}\`, options);
  if (!response.ok) {
    throw new Error(\`API Error: \${response.statusText}\`);
  }
  return response.json();
}

export const checkHealth = () => fetchAPI('/api/health');
export const getDatasets = () => fetchAPI('/api/datasets');
export const getDatasetInfo = (id: string) => fetchAPI(\`/api/datasets/\${id}\`);
export const getEngines = (id: string) => fetchAPI(\`/api/datasets/\${id}/engines\`);
export const getEngineOverview = (id: string, eid: string) => fetchAPI(\`/api/datasets/\${id}/engines/\${eid}\`);
export const getRULPrediction = (id: string, eid: string) => fetchAPI(\`/api/datasets/\${id}/engines/\${eid}/rul\`);
export const getRULHistory = (id: string, eid: string) => fetchAPI(\`/api/datasets/\${id}/engines/\${eid}/rul/history\`);
export const getSensorData = (id: string, eid: string) => fetchAPI(\`/api/datasets/\${id}/engines/\${eid}/sensors\`);
export const getSensorDetail = (id: string, eid: string, sid: string) => fetchAPI(\`/api/datasets/\${id}/engines/\${eid}/sensors/\${sid}\`);
export const getSHAPExplanation = (id: string, eid: string) => fetchAPI(\`/api/datasets/\${id}/engines/\${eid}/shap\`);
export const getModelMetrics = () => fetchAPI('/api/model/metrics');
export const getEvalData = (id: string) => fetchAPI(\`/api/model/metrics/\${id}/eval_data\`);
export const getDatasetData = (id: string, page = 1, pageSize = 50, engineId?: string) => {
  let url = \`/api/datasets/\${id}/data?page=\${page}&page_size=\${pageSize}\`;
  if (engineId) url += \`&engine_id=\${engineId}\`;
  return fetchAPI(url);
};
`,
  'src/components/LoadingSpinner.tsx': `import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner: React.FC = () => {
  return (
    <div className="flex items-center justify-center p-8 w-full h-full">
      <Loader2 className="w-8 h-8 text-cyan-500 animate-spin" />
    </div>
  );
};
export default LoadingSpinner;
`,
  'src/components/ErrorMessage.tsx': `import React from 'react';
import { AlertTriangle } from 'lucide-react';

export const ErrorMessage: React.FC<{ message: string }> = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-red-400 bg-red-950/20 rounded-lg border border-red-900/50">
      <AlertTriangle className="w-8 h-8 mb-2" />
      <p>{message}</p>
    </div>
  );
};
export default ErrorMessage;
`,
  'src/components/StatusBadge.tsx': `import React from 'react';

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const getStatusStyle = () => {
    switch(status.toLowerCase()) {
      case 'healthy': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50';
      case 'early degradation': return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/50';
      case 'degradation': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
      case 'warning': return 'bg-orange-500/20 text-orange-400 border-orange-500/50';
      case 'critical': return 'bg-red-500/20 text-red-400 border-red-500/50';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/50';
    }
  };

  return (
    <span className={\`px-3 py-1 rounded-full text-xs font-semibold border \${getStatusStyle()}\`}>
      {status}
    </span>
  );
};
export default StatusBadge;
`,
  'src/components/MetricCard.tsx': `import React from 'react';

export const MetricCard: React.FC<{ title: string, value: string | number, icon?: React.ReactNode, description?: string }> = ({ title, value, icon, description }) => {
  return (
    <div className="bg-slate-900/50 border border-slate-700/50 p-6 rounded-xl flex flex-col">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-slate-400 text-sm font-medium">{title}</h3>
        {icon && <div className="text-cyan-500">{icon}</div>}
      </div>
      <div className="text-3xl font-bold text-slate-100">{value}</div>
      {description && <p className="text-xs text-slate-500 mt-2">{description}</p>}
    </div>
  );
};
export default MetricCard;
`,
  'src/components/Sidebar.tsx': `import React, { useState } from 'react';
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
      className={\`fixed top-0 left-0 h-screen bg-slate-950 border-r border-slate-800 transition-all duration-300 z-50 flex flex-col \${isExpanded ? 'w-64' : 'w-16'}\`}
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
            className={({ isActive }) => \`
              flex items-center px-4 py-3 mx-2 rounded-lg transition-colors
              \${isActive ? 'bg-cyan-950/50 text-cyan-400' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}
            \`}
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
`,
  'src/components/Layout.tsx': `import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export const Layout: React.FC = () => {
  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar />
      <main className="flex-1 ml-16 min-h-screen overflow-x-hidden">
        <div className="p-6 md:p-8 max-w-7xl mx-auto h-full">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
export default Layout;
`,
  'src/pages/Dashboard.tsx': `import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { getDatasets, getEngines, getRULPrediction, getRULHistory } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import StatusBadge from '../components/StatusBadge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Play, Settings } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { selectedDataset, setSelectedDataset, selectedEngine, setSelectedEngine } = useAppContext();
  
  const [datasets, setDatasets] = useState<string[]>([]);
  const [engines, setEngines] = useState<number[]>([]);
  
  const [localEngine, setLocalEngine] = useState<string>('');
  
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [rulData, setRulData] = useState<any>(null);
  const [historyData, setHistoryData] = useState<any[]>([]);

  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        const data = await getDatasets();
        setDatasets(data.datasets);
        if (data.datasets.length > 0 && !selectedDataset) {
          setSelectedDataset(data.datasets[0]);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (selectedDataset) {
      getEngines(selectedDataset).then(data => {
        setEngines(data.engines);
        if (data.engines.length > 0 && !localEngine) {
          setLocalEngine(data.engines[0].toString());
        }
      }).catch(console.error);
    }
  }, [selectedDataset]);
  
  useEffect(() => {
    if (selectedEngine && selectedDataset) {
      setLocalEngine(selectedEngine);
      handleAnalyze(selectedEngine);
    }
  }, [selectedEngine, selectedDataset]);

  const handleAnalyze = async (engId = localEngine) => {
    if (!engId) return;
    try {
      setAnalyzing(true);
      setSelectedEngine(engId);
      const [rulRes, histRes] = await Promise.all([
        getRULPrediction(selectedDataset, engId),
        getRULHistory(selectedDataset, engId)
      ]);
      setRulData(rulRes);
      setHistoryData(histRes.predictions);
    } catch (err: any) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Engine RUL Prediction</h1>
        <p className="text-slate-400 mt-2">Select a dataset and engine to analyze Remaining Useful Life.</p>
      </div>

      <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl flex flex-col md:flex-row gap-4 items-end">
        <div className="flex-1 w-full">
          <label className="block text-sm font-medium text-slate-400 mb-2">Dataset</label>
          <select 
            className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none"
            value={selectedDataset}
            onChange={e => {
                setSelectedDataset(e.target.value);
                setLocalEngine('');
                setRulData(null);
            }}
          >
            {datasets.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        
        <div className="flex-1 w-full">
          <label className="block text-sm font-medium text-slate-400 mb-2">Engine ID</label>
          <select 
            className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none"
            value={localEngine}
            onChange={e => setLocalEngine(e.target.value)}
          >
            <option value="">Select Engine...</option>
            {engines.map(e => <option key={e} value={e.toString()}>Engine {e}</option>)}
          </select>
        </div>
        
        <button 
          onClick={() => handleAnalyze()}
          disabled={!localEngine || analyzing}
          className="w-full md:w-auto px-8 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {analyzing ? <Settings className="animate-spin w-5 h-5" /> : <Play className="w-5 h-5" />}
          Analyze Engine
        </button>
      </div>

      {analyzing ? (
        <div className="h-64 flex items-center justify-center"><LoadingSpinner /></div>
      ) : rulData ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl text-center flex flex-col items-center justify-center">
              <div className="text-slate-400 text-sm font-medium mb-2">Estimated RUL</div>
              <div className="text-6xl font-bold text-cyan-400">{Math.round(rulData.predictedRUL)}</div>
              <div className="text-slate-500 text-sm mt-2">Cycles remaining</div>
            </div>
            
            <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl text-center flex flex-col items-center justify-center">
              <div className="text-slate-400 text-sm font-medium mb-2">Current Cycle</div>
              <div className="text-5xl font-bold text-slate-200">{rulData.currentCycle}</div>
              <div className="text-slate-500 text-sm mt-2">Operating cycles</div>
            </div>

            <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl text-center flex flex-col items-center justify-center">
              <div className="text-slate-400 text-sm font-medium mb-4">Health Status</div>
              <StatusBadge status={rulData.healthStatus} />
            </div>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
            <h3 className="text-lg font-medium text-slate-200 mb-6">Estimated RUL Over Time</h3>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={historyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="cycle" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                    itemStyle={{ color: '#06b6d4' }}
                  />
                  <Line type="monotone" dataKey="predictedRUL" stroke="#06b6d4" strokeWidth={2} dot={false} name="Est. RUL" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
        <div className="h-64 flex items-center justify-center bg-slate-900/20 border border-slate-800 border-dashed rounded-xl text-slate-500">
          Select an engine and click Analyze to view predictions.
        </div>
      )}
    </div>
  );
};
export default Dashboard;
`,
  'src/pages/EngineAnalysis.tsx': `import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { getSensorData, getEngineOverview } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import StatusBadge from '../components/StatusBadge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = ['#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export const EngineAnalysis: React.FC = () => {
  const { selectedDataset, selectedEngine } = useAppContext();
  
  const [engineInfo, setEngineInfo] = useState<any>(null);
  const [sensorData, setSensorData] = useState<any>(null);
  const [selectedSensors, setSelectedSensors] = useState<string[]>(['sensor_2', 'sensor_3']);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedDataset || !selectedEngine) return;
    
    const load = async () => {
      try {
        setLoading(true);
        const [info, sensors] = await Promise.all([
          getEngineOverview(selectedDataset, selectedEngine),
          getSensorData(selectedDataset, selectedEngine)
        ]);
        setEngineInfo(info);
        setSensorData(sensors.sensors);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [selectedDataset, selectedEngine]);

  if (!selectedEngine) {
    return <div className="text-slate-500 p-8 text-center bg-slate-900/30 rounded-xl border border-slate-800">Please select an engine from the Dashboard first.</div>;
  }
  
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!engineInfo || !sensorData) return null;

  // Transform data for recharts
  // sensors format: { sensor_1: [{cycle: 1, value: 500}, ...], ... }
  // we need: [{cycle: 1, sensor_1: 500, sensor_2: 600}, ...]
  
  const cycles = sensorData[selectedSensors[0]]?.map((d: any) => d.cycle) || [];
  const chartData = cycles.map((c: number, idx: number) => {
    const point: any = { cycle: c };
    selectedSensors.forEach(s => {
      if (sensorData[s] && sensorData[s][idx]) {
        point[s] = sensorData[s][idx].value;
      }
    });
    return point;
  });

  const toggleSensor = (s: string) => {
    if (selectedSensors.includes(s)) {
      if (selectedSensors.length > 1) {
        setSelectedSensors(selectedSensors.filter(x => x !== s));
      }
    } else {
      if (selectedSensors.length < 4) {
        setSelectedSensors([...selectedSensors, s]);
      }
    }
  };

  const allSensors = Object.keys(sensorData).sort((a,b) => {
      const na = parseInt(a.split('_')[1] || '0');
      const nb = parseInt(b.split('_')[1] || '0');
      return na - nb;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-slate-100">Engine Analysis</h1>
          <p className="text-slate-400 mt-2">Engine {engineInfo.engineId} • Dataset {selectedDataset}</p>
        </div>
        <StatusBadge status={engineInfo.healthStatus} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl">
          <div className="text-slate-400 text-xs">Current Cycle</div>
          <div className="text-xl font-bold text-slate-200">{engineInfo.currentCycle}</div>
        </div>
        <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl">
          <div className="text-slate-400 text-xs">Total Cycles (Run to failure)</div>
          <div className="text-xl font-bold text-slate-200">{engineInfo.totalCycles}</div>
        </div>
        <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl col-span-2">
          <div className="text-slate-400 text-xs">Estimated RUL</div>
          <div className="text-xl font-bold text-cyan-400">{Math.round(engineInfo.predictedRUL)} cycles remaining</div>
        </div>
      </div>

      <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
        <h3 className="text-lg font-medium text-slate-200 mb-4">Multi-Sensor Time Series</h3>
        
        <div className="flex flex-wrap gap-2 mb-6">
          {allSensors.map(s => {
            const isSelected = selectedSensors.includes(s);
            return (
              <button
                key={s}
                onClick={() => toggleSensor(s)}
                className={\`px-3 py-1 text-xs rounded-full border transition-colors \${
                  isSelected 
                    ? 'bg-cyan-900/30 border-cyan-500 text-cyan-300' 
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500'
                }\`}
              >
                {s.replace('_', ' ').toUpperCase()}
              </button>
            )
          })}
          <div className="text-xs text-slate-500 py-1 ml-auto">Select up to 4 sensors</div>
        </div>

        <div className="h-96 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="cycle" stroke="#64748b" />
              <YAxis stroke="#64748b" domain={['auto', 'auto']} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
              />
              <Legend />
              {selectedSensors.map((s, idx) => (
                <Line 
                  key={s} 
                  type="monotone" 
                  dataKey={s} 
                  stroke={COLORS[idx % COLORS.length]} 
                  strokeWidth={2} 
                  dot={false}
                  name={s.replace('_', ' ').toUpperCase()}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
export default EngineAnalysis;
`,
  'src/pages/SensorAnalytics.tsx': `import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { getSensorData, getSensorDetail } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const SensorAnalytics: React.FC = () => {
  const { selectedDataset, selectedEngine } = useAppContext();
  
  const [sensorsList, setSensorsList] = useState<any[]>([]);
  const [selectedSensor, setSelectedSensor] = useState<string | null>(null);
  const [sensorDetail, setSensorDetail] = useState<any>(null);
  
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!selectedDataset || !selectedEngine) return;
    
    const load = async () => {
      try {
        setLoading(true);
        const data = await getSensorData(selectedDataset, selectedEngine);
        // build summary stats client-side or just use latest value for table
        const summary = Object.keys(data.sensors).map(key => {
          const arr = data.sensors[key];
          const latest = arr[arr.length - 1]?.value || 0;
          const first = arr[0]?.value || 0;
          return {
            id: key,
            name: key.replace('_', ' ').toUpperCase(),
            current: latest,
            trend: latest > first ? 'increasing' : (latest < first ? 'decreasing' : 'stable')
          };
        }).sort((a,b) => parseInt(a.id.split('_')[1]||'0') - parseInt(b.id.split('_')[1]||'0'));
        setSensorsList(summary);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [selectedDataset, selectedEngine]);

  useEffect(() => {
    if (!selectedSensor || !selectedDataset || !selectedEngine) return;
    
    const loadDetail = async () => {
      try {
        setDetailLoading(true);
        const data = await getSensorDetail(selectedDataset, selectedEngine, selectedSensor);
        setSensorDetail(data);
      } catch (err: any) {
        console.error(err);
      } finally {
        setDetailLoading(false);
      }
    };
    loadDetail();
  }, [selectedSensor, selectedDataset, selectedEngine]);

  if (!selectedEngine) {
    return <div className="text-slate-500 p-8 text-center bg-slate-900/30 rounded-xl border border-slate-800">Please select an engine from the Dashboard first.</div>;
  }

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;

  const filteredSensors = sensorsList.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex flex-col h-full space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Sensor Analytics</h1>
        <p className="text-slate-400 mt-2">Deep dive into individual sensor performance.</p>
      </div>

      <div className="flex gap-6 h-full flex-col lg:flex-row">
        
        <div className="lg:w-1/3 bg-slate-900/50 border border-slate-800 rounded-xl flex flex-col h-[600px]">
          <div className="p-4 border-b border-slate-800">
            <input 
              type="text" 
              placeholder="Search sensors..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>
          <div className="overflow-y-auto flex-1 p-2 space-y-1">
            {filteredSensors.map(s => (
              <button
                key={s.id}
                onClick={() => setSelectedSensor(s.id)}
                className={\`w-full text-left px-4 py-3 rounded-lg flex justify-between items-center transition-colors \${
                  selectedSensor === s.id 
                    ? 'bg-cyan-900/30 text-cyan-400' 
                    : 'text-slate-300 hover:bg-slate-800'
                }\`}
              >
                <span className="font-medium text-sm">{s.name}</span>
                <span className="text-xs font-mono text-slate-500">{s.current.toFixed(4)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:w-2/3 bg-slate-900/50 border border-slate-800 rounded-xl p-6 min-h-[600px] flex flex-col">
          {!selectedSensor ? (
            <div className="flex-1 flex items-center justify-center text-slate-500">
              Select a sensor to view details
            </div>
          ) : detailLoading ? (
            <div className="flex-1 flex items-center justify-center"><LoadingSpinner /></div>
          ) : sensorDetail ? (
            <div className="flex flex-col h-full">
              <div className="mb-6 flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-bold text-slate-100">{sensorDetail.sensorId.replace('_', ' ').toUpperCase()}</h2>
                  <p className="text-sm text-slate-400">Detailed historical data</p>
                </div>
                <div className="bg-slate-950 border border-slate-700 px-4 py-2 rounded-lg text-center">
                  <div className="text-xs text-slate-500">Current Value</div>
                  <div className="text-lg font-mono font-bold text-cyan-400">{sensorDetail.stats.current.toFixed(4)}</div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4 mb-6">
                <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg text-center">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider">Mean</div>
                  <div className="text-sm font-mono text-slate-300">{sensorDetail.stats.mean.toFixed(4)}</div>
                </div>
                <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg text-center">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider">Min</div>
                  <div className="text-sm font-mono text-slate-300">{sensorDetail.stats.min.toFixed(4)}</div>
                </div>
                <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg text-center">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider">Max</div>
                  <div className="text-sm font-mono text-slate-300">{sensorDetail.stats.max.toFixed(4)}</div>
                </div>
                <div className="bg-slate-950 border border-slate-800 p-3 rounded-lg text-center">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider">Std Dev</div>
                  <div className="text-sm font-mono text-slate-300">{sensorDetail.stats.std.toFixed(4)}</div>
                </div>
              </div>

              <div className="flex-1 min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sensorDetail.data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="cycle" stroke="#64748b" />
                    <YAxis stroke="#64748b" domain={['auto', 'auto']} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                      itemStyle={{ color: '#06b6d4', fontFamily: 'monospace' }}
                    />
                    <Line type="monotone" dataKey="value" stroke="#06b6d4" strokeWidth={2} dot={false} name="Value" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          ) : null}
        </div>

      </div>
    </div>
  );
};
export default SensorAnalytics;
`,
  'src/pages/Explainability.tsx': `import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { getSHAPExplanation } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { BrainCircuit } from 'lucide-react';

export const Explainability: React.FC = () => {
  const { selectedDataset, selectedEngine } = useAppContext();
  const [shapData, setShapData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedDataset || !selectedEngine) return;
    
    const load = async () => {
      try {
        setLoading(true);
        const data = await getSHAPExplanation(selectedDataset, selectedEngine);
        // Sort features by absolute SHAP value for chart
        const sorted = [...data.features].sort((a,b) => b.absShapValue - a.absShapValue).slice(0, 15);
        data.chartData = sorted;
        setShapData(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [selectedDataset, selectedEngine]);

  if (!selectedEngine) {
    return <div className="text-slate-500 p-8 text-center bg-slate-900/30 rounded-xl border border-slate-800">Please select an engine from the Dashboard first.</div>;
  }

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!shapData) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Why did the model predict this RUL?</h1>
        <p className="text-slate-400 mt-2">SHAP (SHapley Additive exPlanations) values for Engine {selectedEngine}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="lg:col-span-2 bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
          <h3 className="text-lg font-medium text-slate-200 mb-6">Feature Importance (Top 15)</h3>
          <div className="h-[500px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={shapData.chartData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={true} vertical={false} />
                <XAxis type="number" stroke="#64748b" />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" width={80} tick={{fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                  cursor={{fill: '#1e293b', opacity: 0.4}}
                  formatter={(value: number) => [value.toFixed(4), 'SHAP Value']}
                />
                <Bar dataKey="shapValue" radius={[0, 4, 4, 0]}>
                  {shapData.chartData.map((entry: any, index: number) => (
                    <Cell key={\`cell-\${index}\`} fill={entry.shapValue > 0 ? '#06b6d4' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4 text-sm text-slate-400">
            <div className="flex items-center gap-2"><div className="w-3 h-3 bg-cyan-500 rounded-sm"></div> Increases RUL Prediction</div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 bg-red-500 rounded-sm"></div> Decreases RUL Prediction</div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl border-l-4 border-l-cyan-500">
            <div className="flex items-center gap-2 mb-4">
              <BrainCircuit className="text-cyan-500" />
              <h3 className="text-lg font-medium text-slate-200">AI Explanation</h3>
            </div>
            <p className="text-slate-300 leading-relaxed text-sm">
              {shapData.explanationText || \`Based on the current sensor readings, the model predicts an estimated RUL of \${Math.round(shapData.predictedRUL)} cycles.\`}
            </p>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
            <h3 className="text-lg font-medium text-slate-200 mb-4">Key Contributors</h3>
            
            <div className="mb-4">
              <div className="text-xs text-red-400 font-semibold uppercase tracking-wider mb-2">Negative Impacts (Accelerating Degradation)</div>
              <ul className="space-y-2">
                {shapData.negativeContributors?.slice(0,3).map((c: any) => (
                  <li key={c.name} className="flex justify-between text-sm bg-slate-950 p-2 rounded border border-slate-800">
                    <span className="text-slate-300">{c.name.replace('_', ' ')}</span>
                    <span className="text-red-400 font-mono">{c.shapValue.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="text-xs text-cyan-400 font-semibold uppercase tracking-wider mb-2">Positive Impacts (Health Indicators)</div>
              <ul className="space-y-2">
                {shapData.positiveContributors?.slice(0,3).map((c: any) => (
                  <li key={c.name} className="flex justify-between text-sm bg-slate-950 p-2 rounded border border-slate-800">
                    <span className="text-slate-300">{c.name.replace('_', ' ')}</span>
                    <span className="text-cyan-400 font-mono">+{c.shapValue.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
export default Explainability;
`,
  'src/pages/DatasetExplorer.tsx': `import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { getDatasetInfo, getDatasetData } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const DatasetExplorer: React.FC = () => {
  const { selectedDataset } = useAppContext();
  
  const [info, setInfo] = useState<any>(null);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 50;

  useEffect(() => {
    if (!selectedDataset) return;
    
    const loadInfo = async () => {
      try {
        const inf = await getDatasetInfo(selectedDataset);
        setInfo(inf);
        setTotalPages(Math.ceil(inf.n_records / pageSize));
      } catch (err: any) {
        console.error(err);
      }
    };
    loadInfo();
  }, [selectedDataset]);

  useEffect(() => {
    if (!selectedDataset) return;
    
    const loadData = async () => {
      try {
        setLoading(true);
        const res = await getDatasetData(selectedDataset, page, pageSize);
        setData(res.data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [selectedDataset, page]);

  if (error) return <ErrorMessage message={error} />;

  const columns = ['engine_id', 'cycle', 'op_setting_1', 'op_setting_2', 'op_setting_3'];
  for (let i = 1; i <= 21; i++) columns.push(\`sensor_\${i}\`);

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Dataset Explorer</h1>
        <p className="text-slate-400 mt-2">Browse raw C-MAPSS dataset records.</p>
      </div>

      {info && (
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl text-center">
            <div className="text-slate-400 text-xs uppercase">Engines</div>
            <div className="text-2xl font-bold text-slate-200">{info.n_engines}</div>
          </div>
          <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl text-center">
            <div className="text-slate-400 text-xs uppercase">Total Records</div>
            <div className="text-2xl font-bold text-slate-200">{info.n_records}</div>
          </div>
          <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl text-center">
            <div className="text-slate-400 text-xs uppercase">Sensors</div>
            <div className="text-2xl font-bold text-slate-200">{info.n_sensors}</div>
          </div>
        </div>
      )}

      <div className="bg-slate-900/50 border border-slate-800 rounded-xl flex-1 flex flex-col overflow-hidden min-h-[500px]">
        <div className="overflow-x-auto flex-1">
          {loading ? (
            <LoadingSpinner />
          ) : (
            <table className="w-full text-sm text-left text-slate-300 whitespace-nowrap">
              <thead className="text-xs text-slate-400 uppercase bg-slate-950/50 sticky top-0 z-10">
                <tr>
                  {columns.map(col => (
                    <th key={col} className="px-4 py-3 font-medium border-b border-slate-800">{col.replace(/_/g, ' ')}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((row, i) => (
                  <tr key={i} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                    {columns.map(col => (
                      <td key={col} className="px-4 py-2 font-mono text-xs">
                        {typeof row[col] === 'number' ? row[col].toFixed(4) : row[col]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
          <span className="text-sm text-slate-400">
            Page <span className="font-semibold text-slate-200">{page}</span> of <span className="font-semibold text-slate-200">{totalPages}</span>
          </span>
          <div className="flex gap-2">
            <button 
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1 || loading}
              className="p-2 rounded bg-slate-800 text-slate-300 disabled:opacity-50 hover:bg-slate-700 transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <button 
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages || loading}
              className="p-2 rounded bg-slate-800 text-slate-300 disabled:opacity-50 hover:bg-slate-700 transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default DatasetExplorer;
`,
  'src/pages/ModelPerformance.tsx': `import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { getModelMetrics, getEvalData } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import MetricCard from '../components/MetricCard';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Activity, Target, TrendingUp } from 'lucide-react';

export const ModelPerformance: React.FC = () => {
  const { selectedDataset } = useAppContext();
  const [metrics, setMetrics] = useState<any>(null);
  const [evalData, setEvalData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedDataset) return;
    
    const load = async () => {
      try {
        setLoading(true);
        const [metRes, evRes] = await Promise.all([
          getModelMetrics(),
          getEvalData(selectedDataset)
        ]);
        setMetrics(metRes.datasets[selectedDataset]);
        
        // Process eval data for scatter plot
        const scatterPoints = evRes.actual.map((act: number, i: number) => ({
          actual: act,
          predicted: evRes.predicted[i],
          error: evRes.errors[i]
        }));
        setEvalData(scatterPoints);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [selectedDataset]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!metrics || !evalData) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Model Performance</h1>
        <p className="text-slate-400 mt-2">Test metrics for dataset {selectedDataset}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard 
          title="Mean Absolute Error (MAE)" 
          value={metrics.test?.mae.toFixed(2) || '-'} 
          icon={<Activity />}
          description="Average magnitude of the errors"
        />
        <MetricCard 
          title="Root Mean Square Error" 
          value={metrics.test?.rmse.toFixed(2) || '-'} 
          icon={<Target />}
          description="Standard deviation of the residuals"
        />
        <MetricCard 
          title="R² Score" 
          value={metrics.test?.r2.toFixed(4) || '-'} 
          icon={<TrendingUp />}
          description="Proportion of variance explained"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
          <h3 className="text-lg font-medium text-slate-200 mb-6">Actual vs Predicted RUL</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" dataKey="actual" name="Actual RUL" stroke="#64748b" domain={[0, 'dataMax']} />
                <YAxis type="number" dataKey="predicted" name="Predicted RUL" stroke="#64748b" domain={[0, 'dataMax']} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
                <Scatter name="Predictions" data={evalData} fill="#06b6d4" opacity={0.6} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
          <h3 className="text-lg font-medium text-slate-200 mb-6">Error Distribution</h3>
          <div className="flex items-center justify-center h-80 text-slate-500 border border-slate-800 border-dashed rounded-lg">
            Histogram rendering requires binning logic (omitted for brevity) <br/>
            Errors range from {Math.min(...evalData.map((d:any)=>d.error)).toFixed(2)} to {Math.max(...evalData.map((d:any)=>d.error)).toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
};
export default ModelPerformance;
`,
  'src/pages/Methodology.tsx': `import React from 'react';
import { Book, Database, Cog, Cpu, Share2, LineChart } from 'lucide-react';

export const Methodology: React.FC = () => {
  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Methodology</h1>
        <p className="text-slate-400 mt-2">Understanding the data pipeline and machine learning approach.</p>
      </div>

      <div className="space-y-6">
        
        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <Database className="text-cyan-500" />
            <h2 className="text-xl font-semibold text-slate-200">1. C-MAPSS Dataset</h2>
          </div>
          <p className="text-slate-400 leading-relaxed text-sm">
            The Commercial Modular Aero-Propulsion System Simulation (C-MAPSS) dataset provided by NASA contains simulated run-to-failure degradation trajectories for turbofan engines. It consists of multiple multivariate time series where each engine starts with different initial wear and manufacturing variations.
          </p>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <Cog className="text-cyan-500" />
            <h2 className="text-xl font-semibold text-slate-200">2. RUL Label Generation & Preprocessing</h2>
          </div>
          <p className="text-slate-400 leading-relaxed text-sm">
            Remaining Useful Life (RUL) is calculated in reverse from the final failure cycle. We apply piecewise linear degradation modeling, capping the maximum RUL (e.g., at 125 cycles) because degradation is not discernible in the early stages of an engine's life. Sensor readings are normalized using Min-Max scaling to ensure equal weighting across features with different units.
          </p>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <Cpu className="text-cyan-500" />
            <h2 className="text-xl font-semibold text-slate-200">3. Machine Learning Model (XGBoost)</h2>
          </div>
          <p className="text-slate-400 leading-relaxed text-sm">
            We use eXtreme Gradient Boosting (XGBoost), a highly efficient tree-based ensemble method, for regression. It handles non-linear relationships well and provides robust performance against outliers. The model learns complex patterns from the 21 sensor readings and 3 operational settings to predict the RUL.
          </p>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <Share2 className="text-cyan-500" />
            <h2 className="text-xl font-semibold text-slate-200">4. SHAP Explainability</h2>
          </div>
          <p className="text-slate-400 leading-relaxed text-sm">
            To make the AI predictions transparent, we utilize SHAP (SHapley Additive exPlanations). It breaks down a prediction to show the exact impact of each sensor reading. Positive SHAP values indicate factors that increase the predicted RUL (healthy indicators), while negative values highlight factors accelerating degradation.
          </p>
        </div>

      </div>
    </div>
  );
};
export default Methodology;
`
};

Object.entries(files).forEach(([filePath, content]) => {
  const fullPath = path.join(root, filePath);
  ensureDir(path.dirname(fullPath));
  fs.writeFileSync(fullPath, content);
  console.log('Created:', filePath);
});
