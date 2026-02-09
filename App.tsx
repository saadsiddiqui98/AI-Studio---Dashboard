
import React, { useState, useEffect } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  Cell, LineChart, Line, ComposedChart, PieChart, Pie
} from 'recharts';
import { SectionType, Metric } from './types';
import { 
  headlineMetrics as mockHeadlineMetrics, 
  marketingSpendData, 
  retentionCohorts, 
  experienceRatings,
  userSegments,
  habitFormationData,
  reactivationData
} from './mockData';
import MetricCard from './components/MetricCard';
import CohortHeatmap from './components/CohortHeatmap';
import { generateGrowthInsights } from './services/geminiService';
import { fetchMetricsFromSheet } from './services/sheetsService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SectionType>('headline');
  const [aiInsights, setAiInsights] = useState<string | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  
  const [isSheetModalOpen, setIsSheetModalOpen] = useState(false);
  const [sheetId, setSheetId] = useState('');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [liveMetrics, setLiveMetrics] = useState<Metric[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  const currentHeadlineMetrics = isLiveMode ? liveMetrics : mockHeadlineMetrics;

  const handleSyncSheet = async () => {
    if (!sheetId) return;
    setIsSyncing(true);
    setSyncError(null);
    try {
      const data = await fetchMetricsFromSheet(sheetId);
      if (data.length === 0) throw new Error("No data found in sheet. Check headers.");
      setLiveMetrics(data);
      setIsLiveMode(true);
      setIsSheetModalOpen(false);
    } catch (err: any) {
      setSyncError(err.message || "Failed to sync. Ensure sheet is published as CSV.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleGenerateInsights = async () => {
    setLoadingInsights(true);
    setAiInsights(null);
    const dataSnapshot = {
      metrics: currentHeadlineMetrics,
      acquisition: marketingSpendData,
      retention: retentionCohorts,
      segments: userSegments,
      experience: experienceRatings
    };
    const insights = await generateGrowthInsights(dataSnapshot);
    setAiInsights(insights);
    setLoadingInsights(false);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'headline':
        const cities = Array.from(new Set(currentHeadlineMetrics.map(m => m.label.split(' ')[0])));
        return (
          <div className="space-y-12 animate-in fade-in duration-500">
            <div className="space-y-10">
              {cities.map((city) => {
                const cityMetrics = currentHeadlineMetrics.filter(m => m.label.startsWith(city));
                if (cityMetrics.length === 0) return null;
                return (
                  <div key={city} className="space-y-4">
                    <div className="flex items-center gap-4">
                      <h3 className="text-sm font-black uppercase text-slate-800 tracking-[0.2em] whitespace-nowrap">{city} Performance</h3>
                      <div className="h-px flex-1 bg-slate-200"></div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                      {cityMetrics.map((m, i) => (
                        <MetricCard key={`${city}-${i}`} metric={{...m, label: m.label.replace(`${city} `, '')}} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'acquisition':
        return (
          <div className="space-y-12 animate-in fade-in duration-500 pb-20">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-[420px]">
              <h3 className="text-lg font-semibold text-slate-800 mb-6">National Spend vs. CAC Performance (MoM)</h3>
              <ResponsiveContainer width="100%" height="80%">
                <ComposedChart data={marketingSpendData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis yAxisId="left" stroke="#6366f1" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis yAxisId="right" orientation="right" stroke="#f43f5e" fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="left" name="Spend" dataKey="spend" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  <Line yAxisId="right" name="CAC" type="monotone" dataKey="cac" stroke="#f43f5e" strokeWidth={3} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        );

      case 'retention':
        return (
          <div className="space-y-12 animate-in fade-in duration-500 pb-20">
             <div className="bg-white p-6 rounded-xl border border-slate-200">
              <h3 className="text-xl font-bold text-slate-800 mb-2">Cohort Lifecycle Analysis</h3>
              <p className="text-slate-500 text-sm">A deep dive into customer loyalty and spending patterns across lifecycles.</p>
            </div>
            <CohortHeatmap data={retentionCohorts} metricType="retention" title="User Retention Cohorts (% Remaining)" />
            <CohortHeatmap data={retentionCohorts} metricType="gmvRetention" title="GMV Retention Cohorts (% Remaining Revenue)" />
            <CohortHeatmap data={retentionCohorts} metricType="ltv" title="Cumulative LTV Cohorts (Wallet Share Rs.)" />
            <CohortHeatmap data={retentionCohorts} metricType="avgGmv" title="Cohort Lifecycle: Avg Sale per User (Rs.)" />
          </div>
        );

      case 'loyalty':
        return (
          <div className="space-y-8 animate-in fade-in duration-500 pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* User Segmentation Pie */}
              <div className="lg:col-span-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 mb-6">User Loyalty Segments</h3>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={userSegments} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5}>
                        {userSegments.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.fill} />)}
                      </Pie>
                      <Tooltip />
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 space-y-2">
                  {userSegments.map((seg) => (
                    <div key={seg.name} className="flex justify-between items-center text-xs p-2 rounded bg-slate-50 border border-slate-100">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: seg.fill }}></div>
                        <span className="font-bold text-slate-700">{seg.name}</span>
                      </div>
                      <span className="text-slate-500">{seg.description}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Habit Formation */}
              <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 mb-6">Habit Formation: Orders per Month Shift</h3>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={habitFormationData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" tickFormatter={(val) => `${val}%`} />
                      <Tooltip />
                      <Legend />
                      <Bar name="1 Order" dataKey="orders_1" stackId="a" fill="#94a3b8" />
                      <Bar name="2-4 Orders" dataKey="orders_2_4" stackId="a" fill="#3b82f6" />
                      <Bar name="5+ Orders" dataKey="orders_5_plus" stackId="a" fill="#10b981" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-xs text-slate-400 italic mt-4">Goal: Increase green (Power User) share and blue (Loyal) share as cohorts mature.</p>
              </div>
            </div>

            {/* Reactivation Analysis */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-lg font-bold text-slate-800 mb-6">Churn vs. Reactivation (Win-back Efficiency)</h3>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={reactivationData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" name="New Churned Users" dataKey="churned" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.1} />
                    <Area type="monotone" name="Reactivated Users" dataKey="reactivated" stroke="#10b981" fill="#10b981" fillOpacity={0.1} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        );

      case 'experience':
        return (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-[450px]">
                <h3 className="text-lg font-semibold text-slate-800 mb-6">Customer Experience Pillars</h3>
                <ResponsiveContainer width="100%" height="90%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={experienceRatings}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="category" fontSize={12} tick={{ fill: '#64748b' }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} />
                    <Radar name="FreshDash Score" dataKey="score" stroke="#10b981" fill="#10b981" fillOpacity={0.5} />
                    <Radar name="Market Benchmark" dataKey="benchmark" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.2} />
                    <Legend />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <aside className="w-full lg:w-72 bg-slate-900 text-white p-8 flex flex-col">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-emerald-500 rounded-lg flex items-center justify-center">
            <i className="fas fa-carrot text-xl"></i>
          </div>
          <h1 className="text-xl font-bold tracking-tight">Growth Dashboard</h1>
        </div>
        <nav className="flex-1 space-y-2">
          {['headline', 'acquisition', 'retention', 'loyalty', 'experience'].map((tab) => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab as SectionType)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all capitalize ${activeTab === tab ? 'bg-slate-800 text-emerald-400 shadow-lg' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
            >
              <i className={`fas fa-${tab === 'headline' ? 'chart-line' : tab === 'acquisition' ? 'users-plus' : tab === 'retention' ? 'user-clock' : tab === 'loyalty' ? 'crown' : 'smile'}`}></i>
              <span className="font-medium">{tab === 'headline' ? 'Headline Summary' : tab === 'experience' ? 'Customer Exp.' : tab === 'loyalty' ? 'Loyalty & Habit' : tab}</span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 overflow-y-auto custom-scrollbar p-6 lg:p-10">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Growth Metrics</h2>
            <p className="text-slate-500">Real-time performance metrics for B2C Grocery Vertical</p>
          </div>
          <button onClick={handleGenerateInsights} disabled={loadingInsights} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg flex items-center gap-2">
            {loadingInsights ? <i className="fas fa-circle-notch animate-spin"></i> : <i className="fas fa-magic"></i>} Generate AI Insights
          </button>
        </header>
        {aiInsights && <div className="mb-8 p-6 bg-indigo-50 border border-indigo-100 rounded-xl prose prose-sm prose-indigo max-w-none text-indigo-900 leading-relaxed whitespace-pre-wrap font-medium">{aiInsights}</div>}
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
