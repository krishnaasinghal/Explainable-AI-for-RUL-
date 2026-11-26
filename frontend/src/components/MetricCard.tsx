import React from 'react';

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
