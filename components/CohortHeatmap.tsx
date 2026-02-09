
import React from 'react';
import { CohortData } from '../types';

interface CohortHeatmapProps {
  data: CohortData[];
  metricType: 'retention' | 'avgGmv' | 'gmvRetention' | 'ltv';
  title: string;
}

const CohortHeatmap: React.FC<CohortHeatmapProps> = ({ data, metricType, title }) => {
  const maxMonths = 13; // 0 to 12
  
  // Calculate value range for dynamic coloring
  const values = data.flatMap(d => {
    if (metricType === 'retention') return d.retention;
    if (metricType === 'avgGmv') return d.avgGmv || [];
    if (metricType === 'gmvRetention') return d.gmvRetention || [];
    return d.ltv || [];
  });
  const maxVal = Math.max(...values);
  const minVal = Math.min(...values.filter(v => v > 0));

  const getColor = (value: number, index: number) => {
    if (metricType === 'retention') {
      if (index === 0) return 'bg-white text-slate-800';
      if (value >= 35) return 'bg-[#4a9f7a] text-white';
      if (value >= 30) return 'bg-[#6ab994] text-white';
      if (value >= 25) return 'bg-[#89d2ae] text-slate-800';
      if (value >= 20) return 'bg-[#a9e8c8] text-slate-800';
      if (value >= 15) return 'bg-[#c9f9e1] text-slate-800';
      if (value >= 10) return 'bg-[#e2fdef] text-slate-800';
      return 'bg-[#f0fff8] text-slate-800';
    } else if (metricType === 'gmvRetention') {
      if (index === 0) return 'bg-white text-slate-800';
      if (value >= 35) return 'bg-[#6d28d9] text-white';
      if (value >= 30) return 'bg-[#7c3aed] text-white';
      if (value >= 25) return 'bg-[#8b5cf6] text-white';
      if (value >= 20) return 'bg-[#a78bfa] text-slate-800';
      if (value >= 15) return 'bg-[#c4b5fd] text-slate-800';
      if (value >= 10) return 'bg-[#ddd6fe] text-slate-800';
      return 'bg-[#ede9fe] text-slate-800';
    } else if (metricType === 'ltv') {
      // For LTV, higher values are better and they grow over time (Orange scale)
      const range = maxVal - minVal;
      const percent = range > 0 ? (value - minVal) / range : 0;
      if (percent >= 0.8) return 'bg-[#b45309] text-white';
      if (percent >= 0.6) return 'bg-[#d97706] text-white';
      if (percent >= 0.4) return 'bg-[#f59e0b] text-white';
      if (percent >= 0.2) return 'bg-[#fbbf24] text-slate-800';
      return 'bg-[#fef3c7] text-slate-800';
    } else {
      const range = maxVal - minVal;
      const percent = range > 0 ? (value - minVal) / range : 0;
      if (percent >= 0.8) return 'bg-[#1e3a8a] text-white';
      if (percent >= 0.6) return 'bg-[#2563eb] text-white';
      if (percent >= 0.4) return 'bg-[#60a5fa] text-white';
      if (percent >= 0.2) return 'bg-[#93c5fd] text-slate-800';
      return 'bg-[#dbeafe] text-slate-800';
    }
  };

  const formatValue = (value: number) => {
    if (metricType === 'retention' || metricType === 'gmvRetention') return `${value}%`;
    return `Rs.${value}`;
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 overflow-hidden shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <i className={`fas ${
            metricType === 'retention' ? 'fa-layer-group' : 
            metricType === 'avgGmv' ? 'fa-hand-holding-dollar' : 
            metricType === 'gmvRetention' ? 'fa-chart-pie' : 'fa-piggy-bank'
          } ${
            metricType === 'retention' ? 'text-emerald-500' : 
            metricType === 'avgGmv' ? 'text-blue-500' : 
            metricType === 'gmvRetention' ? 'text-purple-500' : 'text-amber-500'
          }`}></i>
          {title}
        </h3>
      </div>
      
      <div className="overflow-x-auto custom-scrollbar">
        <div className="min-w-fit">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-2 px-3 text-[10px] font-black uppercase text-slate-400 border-r border-slate-100 bg-slate-50 w-20">Year</th>
                <th className="text-left py-2 px-3 text-[10px] font-black uppercase text-slate-400 border-r border-slate-100 bg-slate-50 w-20">Month</th>
                {Array.from({ length: maxMonths }).map((_, i) => (
                  <th key={i} className="py-2 px-1 text-[10px] font-black uppercase text-slate-500 text-center w-14 bg-slate-50 border-r border-slate-100 last:border-r-0">
                    M{i}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((cohort, idx) => {
                const [year, month] = cohort.month.split('-');
                const rowValues = 
                  metricType === 'retention' ? cohort.retention : 
                  metricType === 'avgGmv' ? (cohort.avgGmv || []) : 
                  metricType === 'gmvRetention' ? (cohort.gmvRetention || []) : (cohort.ltv || []);
                
                return (
                  <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-1 px-3 text-xs font-bold text-slate-600 border-r border-slate-100">{year}</td>
                    <td className="py-1 px-3 text-xs font-bold text-slate-600 border-r border-slate-100">{parseInt(month)}</td>
                    {Array.from({ length: maxMonths }).map((_, i) => {
                      const val = rowValues[i];
                      return (
                        <td key={i} className={`p-0 text-center border-r border-slate-100 last:border-r-0`}>
                          {val !== undefined ? (
                            <div className={`w-full h-full py-2.5 px-1 text-[10px] font-semibold ${getColor(val, i)} transition-colors duration-200`}>
                              {formatValue(val)}
                            </div>
                          ) : (
                            <div className="w-full h-full py-2.5 bg-slate-50/30"></div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CohortHeatmap;
