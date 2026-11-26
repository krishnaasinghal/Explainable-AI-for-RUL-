import React, { useState, useEffect } from 'react';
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
                className={`w-full text-left px-4 py-3 rounded-lg flex justify-between items-center transition-colors ${
                  selectedSensor === s.id 
                    ? 'bg-cyan-900/30 text-cyan-400' 
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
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
