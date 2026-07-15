import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ImageHistoryTable from '../components/ImageHistoryTable';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { History, TrendingDown, Layers, PieChart as PieIcon, RefreshCw, BarChart2 } from 'lucide-react';

const COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899'];

const HistoryPage = () => {
  
  const [historyList, setHistoryList] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLogs = async () => {
    setError(null);
    try {
      const historyRes = await axios.get('/api/images/history');
      const analyticsRes = await axios.get('/api/images/analytics');
      
      if (historyRes.data.success) {
        setHistoryList(historyRes.data.data);
      }
      if (analyticsRes.data.success) {
        setAnalytics(analyticsRes.data.data);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to sync history from cloud. Please reload.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleDeleteItem = async (id) => {
    try {
      const res = await axios.delete(`/api/images/history/${id}`);
      if (res.data.success) {
        fetchLogs();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to delete history item');
    }
  };

  const handleClearHistory = async () => {
    if (window.confirm('Are you sure you want to clear the entire optimization history log? This action is permanent.')) {
      try {
        const res = await axios.delete('/api/images/history');
        if (res.data.success) {
          fetchLogs();
        }
      } catch (err) {
        console.error(err);
        alert('Failed to clear history');
      }
    }
  };

  const formatSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 KB';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Prepare chart datasets
  const getFormatData = () => {
    if (!analytics || !analytics.formats || analytics.formats.length === 0) return [];
    return analytics.formats.map((item) => ({
      name: item.format,
      value: item.count,
    }));
  };

  const getSavingsData = () => {
    if (historyList.length === 0) return [];
    // Map last 8 items reversed for visual progression over time
    return [...historyList]
      .slice(0, 8)
      .reverse()
      .map((item, index) => ({
        index: index + 1,
        name: item.originalName.substring(0, 8) + '...',
        saved: parseFloat((item.originalSize - item.optimizedSize) / 1024).toFixed(1), // in KB
      }));
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <RefreshCw className="w-8 h-8 animate-spin text-accent-blue" />
      </div>
    );
  }

  const formatData = getFormatData();
  const savingsData = getSavingsData();

  return (
    <div className="space-y-8 pb-12">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-accent-blue/10 border border-accent-blue/20 flex items-center justify-center">
          <History className="w-5 h-5 text-accent-blue" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Analytics Hub & Activity Logs</h2>
          <p className="text-xs text-slate-400">Track and filter metrics of previously processed assets.</p>
        </div>
      </div>

      {/* Analytics summary panels */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="glass-panel p-5 rounded-2xl space-y-2">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Optimized Images</span>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-white">{analytics.totalProcessed}</span>
              <span className="text-xs text-slate-400 font-medium">assets</span>
            </div>
          </div>

          <div className="glass-panel p-5 rounded-2xl space-y-2 border-l-4 border-l-accent-blue bg-gradient-to-r from-accent-blue/5 to-transparent">
            <span className="text-[10px] text-accent-blue font-bold uppercase tracking-wider block">Storage Space Saved</span>
            <span className="text-2xl font-bold text-white">{formatSize(analytics.totalSavedSpace)}</span>
          </div>

          <div className="glass-panel p-5 rounded-2xl space-y-2">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Pre-Processed Weight</span>
            <span className="text-2xl font-bold text-slate-400 line-through">{formatSize(analytics.totalOriginalSize)}</span>
          </div>

          <div className="glass-panel p-5 rounded-2xl space-y-2">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Post-Processed Weight</span>
            <span className="text-2xl font-bold text-accent-emerald">{formatSize(analytics.totalOptimizedSize)}</span>
          </div>
        </div>
      )}

      {/* Analytics Visual Charts Grid */}
      {historyList.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Format Share (Pie Chart) */}
          <div className="lg:col-span-5 glass-panel p-5 rounded-3xl space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-accent-purple" /> Export Formats Split
            </h3>
            
            <div className="h-64 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={formatData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {formatData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(7, 10, 19, 0.95)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '11px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              
              {/* Legend overlay details */}
              <div className="absolute flex flex-col items-center justify-center font-bold pointer-events-none">
                <span className="text-slate-500 text-[10px] uppercase">Format</span>
                <span className="text-white text-base">Ratios</span>
              </div>
            </div>

            {/* Custom chart legend list */}
            <div className="flex flex-wrap gap-x-4 gap-y-2 justify-center text-[10px] font-bold">
              {formatData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="text-slate-400">{entry.name} ({entry.value})</span>
                </div>
              ))}
            </div>
          </div>

          {/* Space Saved Trend (Area Chart) */}
          <div className="lg:col-span-7 glass-panel p-5 rounded-3xl space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-accent-blue" /> Size Reduction Trend (Last 8 images)
            </h3>
            
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={savingsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSaved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={9} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={9} tickLine={false} />
                  <Tooltip
                    formatter={(value) => [`${value} KB Saved`]}
                    contentStyle={{
                      background: 'rgba(7, 10, 19, 0.95)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '11px',
                    }}
                  />
                  <Area type="monotone" dataKey="saved" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorSaved)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* History table list */}
      <ImageHistoryTable
        historyList={historyList}
        onDelete={handleDeleteItem}
        onClear={handleClearHistory}
      />
    </div>
  );
};

export default HistoryPage;
