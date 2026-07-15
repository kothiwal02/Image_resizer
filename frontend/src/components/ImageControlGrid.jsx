import React, { useEffect, useState } from 'react';
import { Link2, Link2Off, RefreshCw, Layers, Sliders, Sparkles, Paintbrush, SlidersHorizontal, Sliders as DimensionsIcon } from 'lucide-react';

const POPULAR_SIZES = [
  { name: 'Instagram Post', width: 1080, height: 1080 },
  { name: 'Full HD Canvas', width: 1920, height: 1080 },
  { name: 'YouTube Thumbnail', width: 1280, height: 720 },
  { name: 'Profile Avatar', width: 400, height: 400 },
  { name: 'LinkedIn Banner', width: 1584, height: 396 },
  { name: 'Pinterest Pin', width: 1000, height: 1500 }
];

const POPULAR_KBS = [20, 50, 100, 200, 250, 500];

const ImageControlGrid = ({
  originalDetails,
  width,
  setWidth,
  height,
  setHeight,
  maintainAspectRatio,
  setMaintainAspectRatio,
  targetKb,
  setTargetKb,
  format,
  setFormat,
  fit,
  setFit,
  background,
  setBackground,
  watermarkType,
  setWatermarkType,
  watermarkText,
  setWatermarkText,
  watermarkColor,
  setWatermarkColor,
  watermarkOpacity,
  setWatermarkOpacity,
  watermarkSize,
  setWatermarkSize,
  watermarkPosition,
  setWatermarkPosition,
  watermarkImage,
  setWatermarkImage,
  watermarkImageSize,
  setWatermarkImageSize,
  onProcess,
  processing,
  isBatchMode
}) => {
  // Navigation tabs state
  const [activeTab, setActiveTab] = useState('dimensions'); // 'dimensions', 'compression', 'watermark'
  
  const [activeSizePreset, setActiveSizePreset] = useState('');
  const [activeKbPreset, setActiveKbPreset] = useState('');
  const [estimatedSizeStr, setEstimatedSizeStr] = useState('');

  // Lock Aspect Ratio calculations
  const handleWidthChange = (val) => {
    const numericVal = val === '' ? '' : parseInt(val) || 0;
    setWidth(numericVal);

    if (maintainAspectRatio && originalDetails && numericVal > 0) {
      const ratio = originalDetails.width / originalDetails.height;
      setHeight(Math.round(numericVal / ratio));
    }
  };

  const handleHeightChange = (val) => {
    const numericVal = val === '' ? '' : parseInt(val) || 0;
    setHeight(numericVal);

    if (maintainAspectRatio && originalDetails && numericVal > 0) {
      const ratio = originalDetails.width / originalDetails.height;
      setWidth(Math.round(numericVal * ratio));
    }
  };

  const toggleAspectLock = () => {
    const nextVal = !maintainAspectRatio;
    setMaintainAspectRatio(nextVal);
    
    if (nextVal && originalDetails && width > 0) {
      const ratio = originalDetails.width / originalDetails.height;
      setHeight(Math.round(width / ratio));
    }
  };

  // Presets loaders
  const loadRandomSizePreset = () => {
    const randomIndex = Math.floor(Math.random() * POPULAR_SIZES.length);
    const preset = POPULAR_SIZES[randomIndex];
    
    if (maintainAspectRatio && originalDetails) {
      setWidth(preset.width);
      const ratio = originalDetails.width / originalDetails.height;
      setHeight(Math.round(preset.width / ratio));
      setActiveSizePreset(`${preset.name} (Aspect Ratio Locked)`);
    } else {
      setWidth(preset.width);
      setHeight(preset.height);
      setActiveSizePreset(preset.name);
    }
    setTimeout(() => setActiveSizePreset(''), 3000);
  };

  const loadRandomKbPreset = () => {
    const randomIndex = Math.floor(Math.random() * POPULAR_KBS.length);
    const selectedKb = POPULAR_KBS[randomIndex];
    setTargetKb(selectedKb);
    setActiveKbPreset(`${selectedKb} KB`);
    setTimeout(() => setActiveKbPreset(''), 3000);
  };

  // Image watermark files loader
  const handleWatermarkFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
      alert('Please upload PNG or JPG format for watermark overlay.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setWatermarkImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Real-time output size estimator
  useEffect(() => {
    if (!originalDetails || originalDetails.type === 'BATCH' || originalDetails.width === 0) {
      setEstimatedSizeStr('');
      return;
    }

    if (targetKb && targetKb > 0) {
      setEstimatedSizeStr(`~${targetKb} KB (Target Limit)`);
      return;
    }

    const originalPixels = originalDetails.width * originalDetails.height;
    const targetW = width || originalDetails.width;
    const targetH = height || originalDetails.height;
    const targetPixels = targetW * targetH;
    const resolutionRatio = targetPixels / originalPixels;
    
    let formatFactor = 1.0;
    if (format === 'webp') formatFactor = 0.65;
    if (format === 'avif') formatFactor = 0.45;
    if (format === 'png') formatFactor = 1.6;

    const finalEstimateBytes = originalDetails.size * resolutionRatio * formatFactor * 0.95;
    
    if (finalEstimateBytes < 1024) {
      setEstimatedSizeStr('~1 KB');
    } else if (finalEstimateBytes < 1024 * 1024) {
      setEstimatedSizeStr(`~${(finalEstimateBytes / 1024).toFixed(0)} KB`);
    } else {
      setEstimatedSizeStr(`~${(finalEstimateBytes / (1024 * 1024)).toFixed(1)} MB`);
    }
  }, [originalDetails, width, height, format, targetKb]);

  return (
    <div className="space-y-5">
      {/* 1. Real-time size estimation badge */}
      {originalDetails && estimatedSizeStr && (
        <div className="p-3 bg-gradient-to-r from-accent-blue/15 to-transparent border border-accent-blue/20 rounded-2xl flex items-center justify-between text-xs transition duration-300">
          <span className="text-slate-400 font-medium font-sans">Estimated Output Size:</span>
          <span className="font-bold text-accent-blue tracking-wide">{estimatedSizeStr}</span>
        </div>
      )}

      {/* 2. Custom settings segment selector */}
      <div className="flex bg-dark-bg/80 p-1 rounded-xl border border-glass-border w-full">
        {[
          { id: 'dimensions', label: 'Dimensions', color: 'border-accent-blue text-accent-blue' },
          { id: 'compression', label: 'Compression', color: 'border-accent-purple text-accent-purple' },
          { id: 'watermark', label: 'Watermark', color: 'border-accent-emerald text-accent-emerald' }
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2 rounded-lg text-[10px] uppercase font-bold tracking-wider transition-all duration-300 ${
                isActive
                  ? `bg-white/[0.03] border-b-2 ${tab.color} font-black`
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 3. Conditional Options Cards */}
      {activeTab === 'dimensions' && (
        <div className="glass-panel p-5 rounded-2xl space-y-4 transition duration-300">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DimensionsIcon className="w-4 h-4 text-accent-blue" />
              <h3 className="text-sm font-semibold text-white">Canvas & Size</h3>
            </div>
            <button
              onClick={loadRandomSizePreset}
              disabled={!originalDetails}
              className="flex items-center gap-1 text-[10px] font-bold text-accent-emerald hover:text-white px-2.5 py-1 rounded-lg bg-accent-emerald/10 hover:bg-accent-emerald/20 transition-all duration-300 disabled:opacity-30"
            >
              <Sparkles className="w-3 h-3" /> Auto Preset
            </button>
          </div>

          {activeSizePreset && (
            <span className="inline-block text-[10px] text-accent-blue font-bold px-2 py-0.5 rounded bg-blue-500/10 animate-pulse">
              {activeSizePreset}
            </span>
          )}

          <div className="grid grid-cols-5 gap-3 items-center">
            {/* Width */}
            <div className="col-span-2 space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Width (px)</label>
              <input
                type="number"
                placeholder={originalDetails ? originalDetails.width : '1920'}
                value={width === 0 ? '' : width}
                onChange={(e) => handleWidthChange(e.target.value)}
                disabled={!originalDetails}
                className="w-full bg-dark-bg/60 border border-glass-border focus:border-accent-blue focus:ring-1 focus:ring-accent-blue/30 rounded-xl px-3 py-2 text-xs text-white outline-none transition disabled:opacity-45"
              />
            </div>

            {/* Aspect Chain Lock */}
            <div className="col-span-1 flex flex-col items-center justify-end h-full pb-0.5">
              <button
                onClick={toggleAspectLock}
                type="button"
                disabled={!originalDetails}
                className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all duration-300 disabled:opacity-45 ${
                  maintainAspectRatio
                    ? 'bg-accent-blue/15 border-accent-blue/40 text-accent-blue shadow-lg'
                    : 'bg-dark-bg/60 border-glass-border text-slate-500 hover:text-slate-300'
                }`}
              >
                {maintainAspectRatio ? <Link2 className="w-4 h-4" /> : <Link2Off className="w-4 h-4" />}
              </button>
            </div>

            {/* Height */}
            <div className="col-span-2 space-y-1.5">
              <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Height (px)</label>
              <input
                type="number"
                placeholder={originalDetails ? originalDetails.height : '1080'}
                value={height === 0 ? '' : height}
                onChange={(e) => handleHeightChange(e.target.value)}
                disabled={!originalDetails}
                className="w-full bg-dark-bg/60 border border-glass-border focus:border-accent-blue focus:ring-1 focus:ring-accent-blue/30 rounded-xl px-3 py-2 text-xs text-white outline-none transition disabled:opacity-45"
              />
            </div>
          </div>

          {/* Resize fit mode selection */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="space-y-1.5 col-span-1">
              <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Fit Mode</label>
              <select
                value={fit}
                onChange={(e) => setFit(e.target.value)}
                disabled={!originalDetails}
                className="w-full bg-dark-bg/60 border border-glass-border text-xs rounded-xl p-2 text-slate-300 focus:border-accent-blue outline-none transition cursor-pointer disabled:opacity-45"
              >
                <option value="inside">Inside (Preserve aspect)</option>
                <option value="cover">Cover (Autocrop borders)</option>
                <option value="contain">Contain (Add borders)</option>
                <option value="fill">Fill (Stretched scale)</option>
              </select>
            </div>

            {/* Background Padding picker */}
            <div className="space-y-1.5 col-span-1">
              <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Pad Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={background.startsWith('#') && background.length === 7 ? background : '#000000'}
                  onChange={(e) => setBackground(e.target.value)}
                  disabled={!originalDetails || fit !== 'contain'}
                  className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer disabled:opacity-30"
                />
                <input
                  type="text"
                  value={background}
                  onChange={(e) => setBackground(e.target.value)}
                  placeholder="#00000000"
                  disabled={!originalDetails || fit !== 'contain'}
                  className="w-full bg-dark-bg/60 border border-glass-border focus:border-accent-blue text-xs rounded-xl px-2 py-1 text-white outline-none disabled:opacity-30"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'compression' && (
        <div className="glass-panel p-5 rounded-2xl space-y-4 transition duration-300 animate-fadeIn">
          {/* Target Weight */}
          <div className="space-y-4 border-b border-glass-border/40 pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-accent-purple" />
                <h3 className="text-sm font-semibold text-white">Target Weight</h3>
              </div>
              <button
                onClick={loadRandomKbPreset}
                disabled={!originalDetails}
                className="flex items-center gap-1 text-[10px] font-bold text-accent-emerald hover:text-white px-2.5 py-1 rounded-lg bg-accent-emerald/10 hover:bg-accent-emerald/20 transition-all duration-300 disabled:opacity-30"
              >
                <Sparkles className="w-3 h-3" /> Auto Weight
              </button>
            </div>

            {activeKbPreset && (
              <span className="inline-block text-[10px] text-accent-purple font-bold px-2 py-0.5 rounded bg-purple-500/10 animate-pulse">
                {activeKbPreset}
              </span>
            )}

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  placeholder="Keep empty for Lossless 95%"
                  value={targetKb || ''}
                  onChange={(e) => setTargetKb(e.target.value === '' ? 0 : parseInt(e.target.value) || 0)}
                  disabled={!originalDetails}
                  className="w-full max-w-[200px] bg-dark-bg/60 border border-glass-border focus:border-accent-blue focus:ring-1 focus:ring-accent-blue/30 rounded-xl px-3 py-2 text-xs text-white outline-none transition disabled:opacity-45"
                />
                <span className="text-xs text-slate-400 font-bold uppercase">KB Target</span>
              </div>

              <div className="space-y-1">
                <input
                  type="range"
                  min="5"
                  max={originalDetails ? Math.round(originalDetails.size / 1024) : 1000}
                  value={targetKb || 5}
                  onChange={(e) => setTargetKb(parseInt(e.target.value))}
                  disabled={!originalDetails}
                  className="w-full h-1 bg-dark-bg/60 rounded-lg appearance-none cursor-pointer accent-accent-blue disabled:opacity-30"
                />
              </div>
            </div>
          </div>

          {/* Format Selection */}
          <div className="space-y-3">
            <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Output Format Matrix</label>
            <div className="grid grid-cols-4 gap-2">
              {['WebP', 'JPEG', 'PNG', 'AVIF'].map((fmt) => {
                const isSelected = format.toLowerCase() === fmt.toLowerCase();
                return (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFormat(fmt.toLowerCase())}
                    disabled={!originalDetails}
                    className={`py-2 rounded-xl text-xs font-semibold tracking-wider transition duration-300 disabled:opacity-30 ${
                      isSelected
                        ? 'bg-gradient-to-tr from-accent-blue to-accent-purple text-white shadow-lg border border-blue-500/20'
                        : 'bg-dark-bg/60 border border-glass-border text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {fmt}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'watermark' && (
        <div className="glass-panel p-5 rounded-2xl space-y-4 transition duration-300">
          <div className="flex items-center gap-2">
            <Paintbrush className="w-4 h-4 text-accent-emerald" />
            <h3 className="text-sm font-semibold text-white">Watermark Overlay</h3>
          </div>

          <div className="space-y-3">
            {/* Watermark Type */}
            <div className="grid grid-cols-3 gap-2">
              {['None', 'Text', 'Image'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setWatermarkType(type.toLowerCase())}
                  disabled={!originalDetails}
                  className={`py-2 rounded-lg text-xs font-semibold tracking-wider transition duration-300 disabled:opacity-30 ${
                    watermarkType === type.toLowerCase()
                      ? 'bg-accent-emerald/20 border border-accent-emerald/40 text-accent-emerald font-bold'
                      : 'bg-dark-bg/60 border border-glass-border text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* Text options */}
            {watermarkType === 'text' && (
              <div className="space-y-3 pt-2">
                <input
                  type="text"
                  placeholder="Watermark Text (e.g. © Brand)"
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  className="w-full bg-dark-bg/60 border border-glass-border focus:border-accent-blue rounded-xl px-3 py-2 text-xs text-white outline-none transition"
                />

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-slate-500 block">Font Size (px)</label>
                    <input
                      type="number"
                      value={watermarkSize}
                      onChange={(e) => setWatermarkSize(e.target.value)}
                      className="w-full bg-dark-bg/60 border border-glass-border rounded-xl px-3 py-1.5 text-xs text-white outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-slate-500 block">Hex Color</label>
                    <div className="flex gap-1.5">
                      <input
                        type="color"
                        value={watermarkColor}
                        onChange={(e) => setWatermarkColor(e.target.value)}
                        className="w-6 h-6 rounded-md bg-transparent cursor-pointer border-0 mt-1"
                      />
                      <input
                        type="text"
                        value={watermarkColor}
                        onChange={(e) => setWatermarkColor(e.target.value)}
                        className="w-full bg-dark-bg/60 border border-glass-border rounded-xl px-2 py-1 text-xs text-white outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Image options */}
            {watermarkType === 'image' && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    id="watermark-image-file"
                    accept="image/png, image/jpeg, image/jpg"
                    className="hidden"
                    onChange={handleWatermarkFile}
                  />
                  <button
                    type="button"
                    onClick={() => document.getElementById('watermark-image-file').click()}
                    className="px-4 py-2 border border-glass-border bg-white/5 hover:bg-white/10 text-xs font-semibold rounded-xl text-slate-300 hover:text-white transition"
                  >
                    Choose PNG Watermark
                  </button>
                  
                  {watermarkImage && (
                    <span className="text-[10px] text-accent-emerald font-bold bg-emerald-500/10 px-2 py-0.5 rounded">
                      Image Loaded
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-slate-500 block">Logo Size (% Width)</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="5"
                      max="50"
                      value={watermarkImageSize}
                      onChange={(e) => setWatermarkImageSize(parseInt(e.target.value))}
                      className="w-full h-1 bg-dark-bg/60 rounded-lg appearance-none cursor-pointer accent-accent-blue"
                    />
                    <span className="text-xs text-slate-400 font-mono w-8">{watermarkImageSize}%</span>
                  </div>
                </div>
              </div>
            )}

            {/* Common Opacity & Position parameters */}
            {watermarkType !== 'none' && (
              <div className="space-y-3 pt-2">
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-bold text-slate-500 block">Watermark Opacity</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={watermarkOpacity * 100}
                      onChange={(e) => setWatermarkOpacity(parseFloat(e.target.value / 100).toFixed(2))}
                      className="w-full h-1 bg-dark-bg/60 rounded-lg appearance-none cursor-pointer accent-accent-blue"
                    />
                    <span className="text-xs text-slate-400 font-mono w-8">{Math.round(watermarkOpacity * 100)}%</span>
                  </div>
                </div>

                {/* Grid positioning northwest, northeast, center, southwest, southeast */}
                <div className="space-y-1.5">
                  <label className="text-[9px] uppercase font-bold text-slate-500 block">Position Align</label>
                  <div className="grid grid-cols-3 gap-1.5 w-32">
                    {[
                      { id: 'northwest', label: 'TL' },
                      { id: 'northeast', label: 'TR' },
                      { id: 'center', label: 'C' },
                      { id: 'southwest', label: 'BL' },
                      { id: 'southeast', label: 'BR' },
                    ].map((pos) => {
                      const isSelected = watermarkPosition === pos.id;
                      return (
                        <button
                          key={pos.id}
                          type="button"
                          onClick={() => setWatermarkPosition(pos.id)}
                          className={`py-1 rounded text-[9px] font-bold transition duration-300 ${
                            isSelected
                              ? 'bg-accent-emerald text-white shadow-lg shadow-emerald-500/10'
                              : 'bg-dark-bg/80 border border-glass-border text-slate-500 hover:text-slate-300'
                          }`}
                          style={pos.id === 'center' ? { gridColumn: '2' } : {}}
                        >
                          {pos.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Action submission button */}
      <button
        onClick={onProcess}
        disabled={!originalDetails || processing}
        className="w-full relative overflow-hidden py-3.5 rounded-2xl font-bold tracking-wide text-sm text-white shadow-lg bg-gradient-to-r from-accent-blue via-accent-purple to-accent-blue bg-[length:200%_auto] hover:bg-right transition-all duration-500 disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center gap-2"
      >
        {processing ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin text-white" />
            {isBatchMode ? 'Processing Bulk Assets...' : 'Optimizing Image Pipeline...'}
          </>
        ) : (
          <>
            {isBatchMode ? 'Optimize & Export Batch List' : 'Optimize & Export Asset'}
          </>
        )}

        {processing && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
            <div className="h-full bg-white animate-loader rounded-full" />
          </div>
        )}
      </button>
    </div>
  );
};

export default ImageControlGrid;
