import React, { useState, useEffect } from 'react';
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
        <div className="lg:col-span-3 bg-slate-900/50 border border-slate-800 p-4 rounded-xl">
          <p className="text-xs text-slate-400">
            SHAP values are model attributions, not proof of physical causation.
            Correlated sensor features may make individual rankings ambiguous;
            synthetic sensor perturbations may create unrealistic combinations.
          </p>
        </div>
        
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
                    <Cell key={`cell-${index}`} fill={entry.shapValue > 0 ? '#06b6d4' : '#ef4444'} />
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
              {shapData.explanationText || `Based on the current sensor readings, the model predicts an estimated RUL of ${Math.round(shapData.predictedRUL)} cycles.`}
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
