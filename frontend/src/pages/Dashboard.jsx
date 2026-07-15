import React, { useState, useEffect } from 'react';
import axios from 'axios';
import UploadZone from '../components/UploadZone';
import ImageControlGrid from '../components/ImageControlGrid';
import BeforeAfterSlider from '../components/BeforeAfterSlider';
import { Image as ImageIcon, Sparkles, ShieldCheck, Files, CheckCircle, Download, Trash2, ArrowRight } from 'lucide-react';

const Dashboard = () => {
  // Single image states
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [originalDetails, setOriginalDetails] = useState(null);
  const [optimizedUrl, setOptimizedUrl] = useState(null);
  const [comparisonMetrics, setComparisonMetrics] = useState(null);

  // Batch images states
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [files, setFiles] = useState([]);
  const [batchResults, setBatchResults] = useState([]);

  // Resize config options
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [maintainAspectRatio, setMaintainAspectRatio] = useState(true);
  const [targetKb, setTargetKb] = useState(100);
  const [format, setFormat] = useState('webp');
  const [fit, setFit] = useState('inside');
  const [background, setBackground] = useState('#00000000');

  // Watermark options
  const [watermarkType, setWatermarkType] = useState('none');
  const [watermarkText, setWatermarkText] = useState('');
  const [watermarkColor, setWatermarkColor] = useState('#ffffff');
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.5);
  const [watermarkSize, setWatermarkSize] = useState(24);
  const [watermarkPosition, setWatermarkPosition] = useState('southeast');
  const [watermarkImage, setWatermarkImage] = useState('');
  const [watermarkImageSize, setWatermarkImageSize] = useState(15);

  // General utility states
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);

  const formatSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 KB';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Switch between modes and clean states
  const handleModeToggle = (mode) => {
    setIsBatchMode(mode);
    setFile(null);
    setPreviewUrl(null);
    setOriginalDetails(null);
    setOptimizedUrl(null);
    setComparisonMetrics(null);
    setFiles([]);
    setBatchResults([]);
    setError(null);
  };

  // Upload/Optimize image pipeline submission handler
  const handleProcessImage = async () => {
    setError(null);
    
    if (isBatchMode) {
      if (files.length === 0) return;
      setProcessing(true);
      setBatchResults([]);
      
      const results = [];
      
      // Process batch items sequentially to prevent high server RAM spikes
      for (let i = 0; i < files.length; i++) {
        const currentFile = files[i];
        try {
          const formData = new FormData();
          formData.append('image', currentFile);
          if (width) formData.append('width', width);
          if (height) formData.append('height', height);
          formData.append('maintainAspectRatio', maintainAspectRatio.toString());
          if (targetKb) formData.append('targetKb', targetKb);
          formData.append('format', format);
          formData.append('fit', fit);
          formData.append('background', background);
          
          // Watermark data
          formData.append('watermarkType', watermarkType);
          if (watermarkType === 'text') {
            formData.append('watermarkText', watermarkText);
            formData.append('watermarkColor', watermarkColor);
            formData.append('watermarkSize', watermarkSize.toString());
          } else if (watermarkType === 'image' && watermarkImage) {
            formData.append('watermarkImage', watermarkImage);
            formData.append('watermarkImageSize', watermarkImageSize.toString());
          }
          if (watermarkType !== 'none') {
            formData.append('watermarkOpacity', watermarkOpacity.toString());
            formData.append('watermarkPosition', watermarkPosition);
          }

          const res = await axios.post('/api/images/process', formData, {
            responseType: 'blob'
          });

          const resHeaders = res.headers;
          const originalName = decodeURIComponent(resHeaders['x-original-name'] || currentFile.name);
          const originalSize = parseInt(resHeaders['x-original-size']) || currentFile.size;
          const optimizedSize = parseInt(resHeaders['x-optimized-size']) || res.data.size;
          const savedSpacePercentage = parseFloat(resHeaders['x-saved-space-percentage']) || 0;
          const wVal = parseInt(resHeaders['x-width']) || width;
          const hVal = parseInt(resHeaders['x-height']) || height;
          const formatVal = resHeaders['x-format'] || format.toUpperCase();

          const blobUrl = URL.createObjectURL(res.data);
          
          results.push({
            name: originalName,
            originalSize,
            optimizedSize,
            savedSpacePercentage,
            width: wVal,
            height: hVal,
            format: formatVal,
            url: blobUrl,
            status: 'done'
          });
        } catch (err) {
          console.error(`Error processing file ${currentFile.name}:`, err);
          results.push({
            name: currentFile.name,
            status: 'error',
            error: err.response?.data?.message || 'Processing failed'
          });
        }
      }
      
      setBatchResults(results);
      setProcessing(false);
    } else {
      if (!file) return;
      setProcessing(true);

      try {
        const formData = new FormData();
        formData.append('image', file);
        if (width) formData.append('width', width);
        if (height) formData.append('height', height);
        formData.append('maintainAspectRatio', maintainAspectRatio.toString());
        if (targetKb) formData.append('targetKb', targetKb);
        formData.append('format', format);
        formData.append('fit', fit);
        formData.append('background', background);
        
        // Watermark data
        formData.append('watermarkType', watermarkType);
        if (watermarkType === 'text') {
          formData.append('watermarkText', watermarkText);
          formData.append('watermarkColor', watermarkColor);
          formData.append('watermarkSize', watermarkSize.toString());
        } else if (watermarkType === 'image' && watermarkImage) {
          formData.append('watermarkImage', watermarkImage);
          formData.append('watermarkImageSize', watermarkImageSize.toString());
        }
        if (watermarkType !== 'none') {
          formData.append('watermarkOpacity', watermarkOpacity.toString());
          formData.append('watermarkPosition', watermarkPosition);
        }

        const res = await axios.post('/api/images/process', formData, {
          responseType: 'blob'
        });

        const resHeaders = res.headers;
        const originalName = decodeURIComponent(resHeaders['x-original-name'] || file.name);
        const originalSize = parseInt(resHeaders['x-original-size']) || file.size;
        const optimizedSize = parseInt(resHeaders['x-optimized-size']) || res.data.size;
        const savedSpacePercentage = parseFloat(resHeaders['x-saved-space-percentage']) || 0;
        const widthVal = parseInt(resHeaders['x-width']) || width;
        const heightVal = parseInt(resHeaders['x-height']) || height;
        const formatVal = resHeaders['x-format'] || format.toUpperCase();

        if (optimizedUrl) URL.revokeObjectURL(optimizedUrl);
        const newOptimizedUrl = URL.createObjectURL(res.data);
        setOptimizedUrl(newOptimizedUrl);

        setComparisonMetrics({
          name: originalName,
          originalSize,
          optimizedSize,
          savedSpacePercentage,
          width: widthVal,
          height: heightVal,
          format: formatVal,
          originalFormat: originalDetails.type,
          originalWidth: originalDetails.width,
          originalHeight: originalDetails.height
        });
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || 'Processing failed. Check parameters and try again.');
      } finally {
        setProcessing(false);
      }
    }
  };

  // Batch downloads loop
  const handleDownloadAll = () => {
    batchResults.forEach((res) => {
      if (res.status === 'done' && res.url) {
        const link = document.createElement('a');
        link.href = res.url;
        link.download = `optimized_${res.name.split('.')[0]}.${res.format.toLowerCase()}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    });
  };

  return (
    <div className="space-y-6 md:space-y-8 pb-12">

      {/* 2. Workspace Modes Toggles */}
      <div className="flex bg-dark-panel/40 p-1.5 rounded-2xl border border-glass-border w-fit">
        <button
          onClick={() => handleModeToggle(false)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition duration-300 ${
            !isBatchMode
              ? 'bg-gradient-to-r from-accent-blue to-accent-purple text-white shadow-lg'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ImageIcon className="w-4 h-4" /> Single Image
        </button>
        <button
          onClick={() => handleModeToggle(true)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition duration-300 ${
            isBatchMode
              ? 'bg-gradient-to-r from-accent-blue to-accent-purple text-white shadow-lg'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Files className="w-4 h-4" /> Batch Processing
        </button>
      </div>

      {/* 3. Main Workspace Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start">
        {/* Upload & Outputs Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel p-4 md:p-5 rounded-3xl space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-accent-blue" />
              {isBatchMode ? 'Source Batch Upload' : 'Source Image Upload'}
            </h3>
            
            <UploadZone
              file={file}
              setFile={setFile}
              files={files}
              setFiles={setFiles}
              isBatchMode={isBatchMode}
              previewUrl={previewUrl}
              setPreviewUrl={setPreviewUrl}
              setOriginalDetails={setOriginalDetails}
            />
          </div>

          {error && (
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-center">
              <p className="text-xs text-rose-300 font-semibold">{error}</p>
            </div>
          )}

          {/* Batch Processing List Results */}
          {isBatchMode && batchResults.length > 0 && (
            <div className="glass-panel p-5 rounded-3xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-accent-blue uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-accent-emerald" /> Optimization Results ({batchResults.filter(r => r.status === 'done').length}/{batchResults.length})
                </h3>
                <button
                  onClick={handleDownloadAll}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-accent-emerald/20 hover:bg-accent-emerald/30 text-accent-emerald text-xs font-bold rounded-xl border border-accent-emerald/30 transition"
                >
                  <Download className="w-3.5 h-3.5" /> Download All
                </button>
              </div>

              <div className="space-y-2">
                {batchResults.map((res, i) => (
                  <div key={i} className="p-3 bg-white/5 border border-glass-border rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                    <div className="overflow-hidden space-y-1">
                      <span className="text-slate-200 font-semibold truncate block max-w-[280px]">{res.name}</span>
                      {res.status === 'done' && (
                        <div className="flex items-center gap-2 text-slate-500 text-[10px] font-medium">
                          <span className="line-through">{formatSize(res.originalSize)}</span>
                          <ArrowRight className="w-3 h-3 text-slate-600" />
                          <span className="text-accent-emerald font-bold">{formatSize(res.optimizedSize)}</span>
                          <span className="bg-emerald-500/10 text-emerald-400 font-bold px-1.5 rounded-md">-{res.savedSpacePercentage}%</span>
                        </div>
                      )}
                    </div>
                    {res.status === 'done' ? (
                      <a
                        href={res.url}
                        download={`optimized_${res.name.split('.')[0]}.${res.format.toLowerCase()}`}
                        className="w-9 h-9 rounded-xl bg-white/5 hover:bg-accent-emerald/20 text-slate-400 hover:text-white flex items-center justify-center border border-glass-border hover:border-accent-emerald/30 transition shadow-inner self-end sm:self-center"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    ) : (
                      <span className="text-[10px] text-rose-400 font-bold bg-rose-500/10 px-2 py-0.5 rounded">
                        Failed
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Single Before/After Compare Slider */}
          {!isBatchMode && optimizedUrl && comparisonMetrics && (
            <div className="glass-panel p-4 md:p-6 rounded-3xl space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent-blue" />
                <h3 className="text-sm font-semibold text-white">Before / After Inspector</h3>
              </div>
              <BeforeAfterSlider
                original={previewUrl}
                optimized={optimizedUrl}
                metrics={comparisonMetrics}
              />
            </div>
          )}
        </div>

        {/* Configuration grid Column */}
        <div className="lg:col-span-5">
          <div className="glass-panel p-5 md:p-6 rounded-3xl space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-accent-purple" /> Control Console
            </h3>
            
            <ImageControlGrid
              originalDetails={isBatchMode ? (files.length > 0 ? { name: `${files.length} Files`, size: files.reduce((acc, c) => acc + c.size, 0), width: 0, height: 0, type: 'BATCH' } : null) : originalDetails}
              width={width}
              setWidth={setWidth}
              height={height}
              setHeight={setHeight}
              maintainAspectRatio={maintainAspectRatio}
              setMaintainAspectRatio={setMaintainAspectRatio}
              targetKb={targetKb}
              setTargetKb={setTargetKb}
              format={format}
              setFormat={setFormat}
              fit={fit}
              setFit={setFit}
              background={background}
              setBackground={setBackground}
              watermarkType={watermarkType}
              setWatermarkType={setWatermarkType}
              watermarkText={watermarkText}
              setWatermarkText={setWatermarkText}
              watermarkColor={watermarkColor}
              setWatermarkColor={setWatermarkColor}
              watermarkOpacity={watermarkOpacity}
              setWatermarkOpacity={setWatermarkOpacity}
              watermarkSize={watermarkSize}
              setWatermarkSize={setWatermarkSize}
              watermarkPosition={watermarkPosition}
              setWatermarkPosition={setWatermarkPosition}
              watermarkImage={watermarkImage}
              setWatermarkImage={setWatermarkImage}
              watermarkImageSize={watermarkImageSize}
              setWatermarkImageSize={setWatermarkImageSize}
              onProcess={handleProcessImage}
              processing={processing}
              isBatchMode={isBatchMode}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
