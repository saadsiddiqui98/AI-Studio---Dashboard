
import React from 'react';
import { Metric, SplitMetric } from '../types';

interface MetricCardProps {
  metric: Metric;
}

const SplitRow: React.FC<{ split: SplitMetric }> = ({ split }) => {
  const isUp = split.change >= 0;
  return (
    <div className="py-2 border-t border-slate-50">
      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-tight block mb-0.5">
        {split.label}
      </span>
      <div className="flex items-center gap-2">
        <div className="flex items-baseline gap-0.5">
          {split.prefix && <span className="text-xs text-slate-400 font-medium">{split.prefix}</span>}
          <span className="text-sm font-semibold text-slate-700">{split.value}</span>
          {split.suffix && <span className="text-xs text-slate-400 font-medium">{split.suffix}</span>}
        </div>
        <div className={`flex items-center gap-0.5 text-[10px] font-bold ${isUp ? 'text-emerald-500' : 'text-rose-500'}`}>
          <i className={`fas fa-caret-${isUp ? 'up' : 'down'}`}></i>
          {Math.abs(split.change)}% MoM
        </div>
      </div>
    </div>
  );
};

const MetricCard: React.FC<MetricCardProps> = ({ metric }) => {
  const isUp = metric.trend === 'up';
  
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 h-full flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider">{metric.label}</h3>
          <div className="flex items-center gap-2">
            {metric.targetAchievement !== undefined && (
              <div className={`text-[10px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1.5 ${
                metric.targetAchievement >= 100 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${metric.targetAchievement >= 100 ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                {Math.round(metric.targetAchievement)}%
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 mb-2">
          <div className="flex items-baseline gap-1">
            <span className="text-slate-400 text-lg font-medium">{metric.prefix}</span>
            <span className="text-2xl font-bold text-slate-900 leading-none">{metric.value}</span>
            <span className="text-slate-400 text-sm font-medium">{metric.suffix}</span>
          </div>
          <div className={`flex items-center gap-1 text-xs font-bold px-1.5 py-0.5 rounded ${isUp ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50'}`}>
            <i className={`fas fa-arrow-trend-${isUp ? 'up' : 'down'}`}></i>
            {Math.abs(metric.change)}%
          </div>
        </div>
      </div>

      {(metric.secondary || metric.conversion) && (
        <div className="mt-3 pt-3 border-t border-slate-50 space-y-2">
          {metric.secondary && (
            <div className="flex justify-between items-center">
              <span className="text-[10px] uppercase font-black text-slate-400 tracking-widest">{metric.secondary.label}</span>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-slate-800">
                  {metric.secondary.prefix}{metric.secondary.value}{metric.secondary.suffix}
                </span>
                {metric.secondary.change !== undefined && (
                  <span className={`flex items-center gap-0.5 text-[10px] font-bold ${metric.secondary.change >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    <i className={`fas fa-caret-${metric.secondary.change >= 0 ? 'up' : 'down'}`}></i>
                    {Math.abs(metric.secondary.change)}%
                  </span>
                )}
              </div>
            </div>
          )}
          {metric.conversion && (
            <div className="flex justify-between items-center">
              <span className="text-[10px] uppercase font-black text-slate-400 tracking-tight">{metric.conversion.label}</span>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-slate-800">
                  {metric.conversion.value.toFixed(1)}%
                </span>
                {metric.conversion.change !== undefined && (
                  <span className={`flex items-center gap-0.5 text-[10px] font-bold ${metric.conversion.change >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    <i className={`fas fa-caret-${metric.conversion.change >= 0 ? 'up' : 'down'}`}></i>
                    {Math.abs(metric.conversion.change)}%
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {metric.split && (
        <div className="mt-1">
          <SplitRow split={metric.split.firstTime} />
          <SplitRow split={metric.split.returning} />
        </div>
      )}
    </div>
  );
};

export default MetricCard;
