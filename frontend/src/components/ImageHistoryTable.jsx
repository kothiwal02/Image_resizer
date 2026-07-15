import React, { useState } from 'react';
import { Search, Trash2, Calendar, FileType, CheckCircle, Info } from 'lucide-react';

const ImageHistoryTable = ({ historyList, onDelete, onClear }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [formatFilter, setFormatFilter] = useState('ALL');

  const formatSize = (bytes) => {
    if (!bytes) return '0 KB';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Filter history
  const filteredHistory = historyList.filter((item) => {
    const matchesSearch = item.originalName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFormat = formatFilter === 'ALL' || item.format.toUpperCase() === formatFilter.toUpperCase();
    return matchesSearch && matchesFormat;
  });

  const uniqueFormats = ['ALL', ...new Set(historyList.map((item) => item.format.toUpperCase()))];

  return (
    <div className="space-y-4">
      {/* Filters Banner */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search by file name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-dark-panel/40 border border-glass-border focus:border-accent-blue focus:ring-1 focus:ring-accent-blue/30 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white outline-none transition"
          />
        </div>

        {/* Format Selectors */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1">
          {uniqueFormats.map((fmt) => (
            <button
              key={fmt}
              onClick={() => setFormatFilter(fmt)}
              className={`px-3.5 py-2 rounded-xl text-[10px] uppercase font-bold tracking-wider transition ${
                formatFilter === fmt
                  ? 'bg-accent-blue/20 text-accent-blue border border-accent-blue/30'
                  : 'bg-dark-panel/30 text-slate-400 border border-glass-border hover:text-slate-200'
              }`}
            >
              {fmt}
            </button>
          ))}

          {historyList.length > 0 && (
            <button
              onClick={onClear}
              className="ml-auto flex items-center gap-1.5 px-3 py-2 rounded-xl text-[10px] uppercase font-bold tracking-wider text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent transition"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear All
            </button>
          )}
        </div>
      </div>

      {/* History Table Container */}
      <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-glass-border bg-dark-panel/20 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-4">Filename</th>
                <th className="px-5 py-4">Format</th>
                <th className="px-5 py-4">Original Size</th>
                <th className="px-5 py-4">Optimized Size</th>
                <th className="px-5 py-4">Space Saved</th>
                <th className="px-5 py-4">Dimensions</th>
                <th className="px-5 py-4">Processed At</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-glass-border/40 text-xs">
              {filteredHistory.length > 0 ? (
                filteredHistory.map((item) => (
                  <tr
                    key={item.imageId || item._id}
                    className="hover:bg-white/[0.02] text-slate-300 transition duration-150"
                  >
                    {/* Filename */}
                    <td className="px-5 py-3.5 font-medium text-white max-w-[200px] truncate" title={item.originalName}>
                      {item.originalName}
                    </td>
                    {/* Format */}
                    <td className="px-5 py-3.5">
                      <span className="px-2 py-0.5 rounded-md bg-white/5 border border-glass-border font-mono text-[10px] text-accent-blue">
                        {item.format}
                      </span>
                    </td>
                    {/* Original Size */}
                    <td className="px-5 py-3.5 font-medium text-slate-400">
                      {formatSize(item.originalSize)}
                    </td>
                    {/* Optimized Size */}
                    <td className="px-5 py-3.5 font-semibold text-accent-emerald">
                      {formatSize(item.optimizedSize)}
                    </td>
                    {/* Saved percentage */}
                    <td className="px-5 py-3.5">
                      <span className="px-2 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-400 text-[10px] font-bold">
                        -{item.savedSpacePercentage}%
                      </span>
                    </td>
                    {/* Dimensions */}
                    <td className="px-5 py-3.5 font-mono text-slate-400">
                      {item.dimensions?.width}x{item.dimensions?.height} px
                    </td>
                    {/* Timestamp */}
                    <td className="px-5 py-3.5 text-slate-400 flex items-center gap-1.5 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      {formatDate(item.processedAt)}
                    </td>
                    {/* Actions */}
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => onDelete(item.imageId || item._id)}
                        className="w-7 h-7 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 flex items-center justify-center transition ml-auto"
                        title="Remove record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="text-center py-10 text-slate-500">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <Info className="w-8 h-8 text-slate-600" />
                      <p className="font-semibold text-sm">No optimization records found</p>
                      <p className="text-xs text-slate-600">
                        {historyList.length === 0
                          ? 'Upload and process images to populate the dashboard analytics.'
                          : 'Try adjusting your search query or format filters.'}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ImageHistoryTable;
