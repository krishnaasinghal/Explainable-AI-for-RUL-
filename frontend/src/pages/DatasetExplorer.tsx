import React, { useState, useEffect } from 'react';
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

  const columns = ['unit_id', 'cycle', 'op_setting_1', 'op_setting_2', 'op_setting_3'];
  for (let i = 1; i <= 21; i++) columns.push(`sensor_${i}`);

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
          <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl text-center">
            <div className="text-slate-400 text-xs uppercase">Train Engines</div>
            <div className="text-2xl font-bold text-slate-200">{info.n_train_engines}</div>
          </div>
          <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl text-center">
            <div className="text-slate-400 text-xs uppercase">Test Engines</div>
            <div className="text-2xl font-bold text-slate-200">{info.n_test_engines}</div>
          </div>
          <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-xl text-center">
            <div className="text-slate-400 text-xs uppercase">Operating Conditions / Fault Modes</div>
            <div className="text-lg font-bold text-slate-200">{info.operating_conditions} / {info.fault_modes?.join(', ')}</div>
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
