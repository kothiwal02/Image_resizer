import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Download, ArrowRight, RefreshCw, Layers } from 'lucide-react';

const BeforeAfterSlider = ({ original, optimized, metrics }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef(null);

  const handleMove = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    let percentage = (x / rect.width) * 100;
    if (percentage < 0) percentage = 0;
    if (percentage > 100) percentage = 100;
    setSliderPosition(percentage);
  };

  const handleTouchMove = (e) => {
    if (e.touches && e.touches[0]) {
      handleMove(e.touches[0].clientX);
    }
  };

  const handleMouseMove = (e) => {
    handleMove(e.clientX);
  };

  const handleMouseDown = () => {
    setIsDragging(true);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => setIsDragging(false);
    const handleGlobalMouseMove = (e) => {
      if (isDragging) handleMove(e.clientX);
    };
    const handleGlobalTouchMove = (e) => {
      if (isDragging && e.touches && e.touches[0]) {
        handleMove(e.touches[0].clientX);
      }
    };

    window.addEventListener('mouseup', handleGlobalMouseUp);
    window.addEventListener('mousemove', handleGlobalMouseMove);
    window.addEventListener('touchend', handleGlobalMouseUp);
    window.addEventListener('touchmove', handleGlobalTouchMove);

    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('touchend', handleGlobalMouseUp);
      window.removeEventListener('touchmove', handleGlobalTouchMove);
    };
  }, [isDragging]);

  const handleDownload = () => {
    if (!optimized) return;
    const link = document.createElement('a');
    link.href = optimized;
    link.download = `optimized_${metrics?.name || 'asset'}.${metrics?.format?.toLowerCase() || 'jpg'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatSize = (bytes) => {
    if (!bytes) return '0 KB';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6">
      {/* Metrics Dashboard */}
      {metrics && (
        <div className="grid grid-cols-3 gap-3">
          <div className="glass-panel p-4 rounded-2xl text-center space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Before Size</span>
            <span className="text-sm font-semibold text-slate-400 line-through">{formatSize(metrics.originalSize)}</span>
          </div>
          <div className="glass-panel p-4 rounded-2xl border-accent-emerald/30 text-center space-y-1 relative overflow-hidden">
            <span className="text-[10px] text-accent-emerald font-bold uppercase tracking-wider block">After Size</span>
            <span className="text-base font-bold text-accent-emerald">{formatSize(metrics.optimizedSize)}</span>
            <span className="absolute top-0 right-0 w-2.5 h-2.5 rounded-bl-lg bg-accent-emerald/20" />
          </div>
          <div className="glass-panel p-4 rounded-2xl bg-gradient-to-tr from-accent-blue/10 to-accent-purple/10 border-accent-blue/20 text-center space-y-1">
            <span className="text-[10px] text-accent-blue font-bold uppercase tracking-wider block">Space Saved</span>
            <span className="text-base font-bold bg-gradient-to-r from-accent-blue to-accent-purple bg-clip-text text-transparent">
              {metrics.savedSpacePercentage}%
            </span>
          </div>
        </div>
      )}

      {/* Before / After Slider Container */}
      <div 
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onTouchStart={handleMouseDown}
        className="w-full aspect-[4/3] rounded-3xl overflow-hidden relative border border-glass-border select-none cursor-ew-resize bg-dark-panel/40"
      >
        {/* Original (Before) - Full Background */}
        <div className="absolute inset-0 w-full h-full flex items-center justify-center p-4">
          <img
            src={original}
            alt="Original"
            className="w-full h-full object-contain pointer-events-none"
          />
          <span className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-xl text-[10px] font-bold text-slate-400 tracking-wider uppercase border border-white/5">
            Original
          </span>
        </div>

        {/* Optimized (After) - Clipping Overlay */}
        <div
          className="absolute inset-0 h-full overflow-hidden border-r border-accent-blue/50"
          style={{ width: `${sliderPosition}%` }}
        >
          <div className="absolute inset-0 w-[100%] h-full flex items-center justify-center p-4" style={{ width: containerRef.current ? containerRef.current.clientWidth : '100%' }}>
            <img
              src={optimized}
              alt="Optimized"
              className="w-full h-full object-contain pointer-events-none"
            />
          </div>
          <span className="absolute top-4 right-4 bg-accent-blue/80 backdrop-blur-md px-3 py-1 rounded-xl text-[10px] font-bold text-white tracking-wider uppercase border border-accent-blue/20">
            Optimized
          </span>
        </div>

        {/* Slider Handle (Divider Bar) */}
        <div
          className="absolute top-0 bottom-0 w-1 bg-accent-blue cursor-ew-resize flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.5)]"
          style={{ left: `${sliderPosition}%` }}
        >
          <div className="w-8 h-8 rounded-full bg-accent-blue text-white flex items-center justify-center border-4 border-dark-bg shadow-xl pointer-events-none">
            <RefreshCw className="w-3 h-3 animate-spin-slow" />
          </div>
        </div>
      </div>

      {/* Specs Comparator Card */}
      {metrics && (
        <div className="glass-panel p-5 rounded-2xl space-y-4">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Asset Properties Comparison</h4>
          <div className="space-y-2.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Resolution</span>
              <div className="flex items-center gap-2 font-medium text-slate-300">
                <span>{metrics.originalWidth}x{metrics.originalHeight} px</span>
                <ArrowRight className="w-3 h-3 text-slate-500" />
                <span className="text-white font-semibold">{metrics.width}x{metrics.height} px</span>
              </div>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Format</span>
              <div className="flex items-center gap-2 font-medium text-slate-300">
                <span>{metrics.originalFormat}</span>
                <ArrowRight className="w-3 h-3 text-slate-500" />
                <span className="text-accent-emerald font-semibold">{metrics.format}</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleDownload}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-xs bg-white/5 hover:bg-accent-emerald/20 text-slate-300 hover:text-white border border-glass-border hover:border-accent-emerald/30 transition-all duration-300"
          >
            <Download className="w-4 h-4" /> Download Optimized Image
          </button>
        </div>
      )}
    </div>
  );
};

export default BeforeAfterSlider;
