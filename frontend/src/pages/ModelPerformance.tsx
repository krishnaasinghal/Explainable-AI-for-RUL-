import React, { useState, useEffect, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { getModelMetrics, getEvalData, getExperimentResults } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import MetricCard from '../components/MetricCard';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Activity, Target, TrendingUp } from 'lucide-react';

export const ModelPerformance: React.FC = () => {
  const { selectedDataset } = useAppContext();
  const [metrics, setMetrics] = useState<any>(null);
  const [evalData, setEvalData] = useState<any[]>([]);
  const [comparison, setComparison] = useState<any[]>([]);
  const [ablation, setAblation] = useState<any[]>([]);
  const [robustness, setRobustness] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedDataset) return;
    
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const [metRes, evRes, comparisonRes, ablationRes, robustnessRes] = await Promise.all([
          getModelMetrics(),
          getEvalData(selectedDataset),
          getExperimentResults('model_comparison').catch(() => null),
          getExperimentResults('ablation').catch(() => null),
          getExperimentResults('robustness').catch(() => null),
        ]);
        setMetrics(metRes.datasets[selectedDataset]);
        setComparison(
          (comparisonRes?.results || []).filter((row: any) => row.dataset === selectedDataset)
        );
        setAblation(
          (ablationRes?.results || []).filter((row: any) => row.dataset === selectedDataset)
        );
        setRobustness(
          (robustnessRes?.results || []).filter((row: any) => row.dataset === selectedDataset)
        );
        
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

  // Build histogram bins from error data
  const histogramData = useMemo(() => {
    if (!evalData.length) return [];
    const errors = evalData.map(d => d.error);
    const min = Math.floor(Math.min(...errors));
    const max = Math.ceil(Math.max(...errors));
    const binCount = 20;
    const binSize = (max - min) / binCount || 1;
    
    const bins: { range: string; count: number; binCenter: number }[] = [];
    for (let i = 0; i < binCount; i++) {
      const lo = min + i * binSize;
      const hi = lo + binSize;
      const count = errors.filter(e => e >= lo && (i === binCount - 1 ? e <= hi : e < hi)).length;
      bins.push({
        range: `${lo.toFixed(0)}`,
        count,
        binCenter: (lo + hi) / 2,
      });
    }
    return bins;
  }, [evalData]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!metrics || !evalData.length) return (
    <div className="text-slate-500 p-8 text-center bg-slate-900/30 rounded-xl border border-slate-800">
      No model metrics available. Train the model first.
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Model Performance</h1>
        <p className="text-slate-400 mt-2">Test metrics for dataset {selectedDataset}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard 
          title="Mean Absolute Error (MAE)" 
          value={metrics.test?.mae?.toFixed(2) || '-'} 
          icon={<Activity />}
          description="Average magnitude of the errors"
        />
        <MetricCard 
          title="Root Mean Square Error" 
          value={metrics.test?.rmse?.toFixed(2) || '-'} 
          icon={<Target />}
          description="Standard deviation of the residuals"
        />
        <MetricCard 
          title="R² Score" 
          value={metrics.test?.r2?.toFixed(4) || '-'} 
          icon={<TrendingUp />}
          description="Proportion of variance explained"
        />
      </div>

      {(comparison.length > 0 || ablation.length > 0 || robustness.length > 0) && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {comparison.length > 0 && (
            <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl overflow-x-auto">
              <h3 className="text-lg font-medium text-slate-200 mb-4">Model Comparison</h3>
              <table className="w-full text-sm text-left text-slate-300">
                <thead><tr className="text-slate-400"><th>Model</th><th>MAE</th><th>RMSE</th><th>R²</th><th>NASA</th></tr></thead>
                <tbody>{comparison.map((row) => (
                  <tr key={row.model} className="border-t border-slate-800">
                    <td className="py-2">{row.model}</td><td>{row.test_mae}</td><td>{row.test_rmse}</td><td>{row.test_r2}</td><td>{row.test_nasa_score}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
          {ablation.length > 0 && (
            <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl overflow-x-auto">
              <h3 className="text-lg font-medium text-slate-200 mb-4">Rolling-Feature Ablation</h3>
              <table className="w-full text-sm text-left text-slate-300">
                <thead><tr className="text-slate-400"><th>Features</th><th>MAE</th><th>RMSE</th><th>R²</th><th>NASA</th></tr></thead>
                <tbody>{ablation.map((row) => (
                  <tr key={row.feature_config} className="border-t border-slate-800">
                    <td className="py-2">{row.feature_config}</td><td>{row.test_mae}</td><td>{row.test_rmse}</td><td>{row.test_r2}</td><td>{row.test_nasa_score}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
          {robustness.length > 0 && (
            <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl overflow-x-auto xl:col-span-2">
              <h3 className="text-lg font-medium text-slate-200 mb-4">Sensor Robustness</h3>
              <table className="w-full text-sm text-left text-slate-300">
                <thead><tr className="text-slate-400"><th>Corruption</th><th>Level</th><th>MAE</th><th>RMSE</th><th>R²</th><th>NASA</th></tr></thead>
                <tbody>{robustness.map((row, i) => (
                  <tr key={`${row.corruption_type}-${row.level}-${i}`} className="border-t border-slate-800">
                    <td className="py-2">{row.corruption_type}</td><td>{row.level}</td><td>{row.test_mae}</td><td>{row.test_rmse}</td><td>{row.test_r2}</td><td>{row.test_nasa_score}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
          <h3 className="text-lg font-medium text-slate-200 mb-6">Actual vs Predicted RUL</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" dataKey="actual" name="Actual RUL" stroke="#64748b" domain={[0, 'dataMax']} label={{ value: 'Actual RUL', position: 'insideBottom', offset: -5, fill: '#64748b' }} />
                <YAxis type="number" dataKey="predicted" name="Predicted RUL" stroke="#64748b" domain={[0, 'dataMax']} label={{ value: 'Predicted RUL', angle: -90, position: 'insideLeft', fill: '#64748b' }} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }} />
                <Scatter name="Predictions" data={evalData} fill="#06b6d4" opacity={0.6} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-xl">
          <h3 className="text-lg font-medium text-slate-200 mb-6">Prediction Error Distribution</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={histogramData} margin={{ top: 10, right: 10, bottom: 20, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="range" stroke="#64748b" tick={{ fontSize: 10 }} label={{ value: 'Error (cycles)', position: 'insideBottom', offset: -5, fill: '#64748b' }} />
                <YAxis stroke="#64748b" label={{ value: 'Count', angle: -90, position: 'insideLeft', fill: '#64748b' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }} />
                <Bar dataKey="count" fill="#06b6d4" radius={[4, 4, 0, 0]} opacity={0.8} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ModelPerformance;
