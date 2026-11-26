import React from 'react';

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
    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusStyle()}`}>
      {status}
    </span>
  );
};
export default StatusBadge;
