import React, { useState, useEffect } from 'react';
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
                className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                  isSelected 
                    ? 'bg-cyan-900/30 border-cyan-500 text-cyan-300' 
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500'
                }`}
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
