import React, { useState, useEffect } from 'react';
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
