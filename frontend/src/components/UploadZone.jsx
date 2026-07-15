import React, { useCallback, useState } from 'react';
import { Upload, X, FileImage, ShieldAlert, Files } from 'lucide-react';

const UploadZone = ({
  file,
  setFile,
  files,
  setFiles,
  isBatchMode,
  previewUrl,
  setPreviewUrl,
  setOriginalDetails
}) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState(null);

  // File validator rules
  const validateFile = (selectedFile) => {
    if (!selectedFile) return { valid: false, error: 'No file selected' };

    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/avif'];
    if (!allowedTypes.includes(selectedFile.type)) {
      return { valid: false, error: `${selectedFile.name}: Unsupported file format. Please upload PNG, JPG, JPEG, WebP, or AVIF.` };
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (selectedFile.size > maxSize) {
      return { valid: false, error: `${selectedFile.name}: File size too large. Maximum allowed size is 10MB.` };
    }

    return { valid: true };
  };

  // Handle single and multiple files processing
  const processSelectedFiles = (selectedFileList) => {
    setError(null);
    if (isBatchMode) {
      const validFiles = [];
      const errors = [];

      // Limit to 10 files max for safety
      const filesArray = Array.from(selectedFileList).slice(0, 10);
      
      filesArray.forEach((f) => {
        const val = validateFile(f);
        if (val.valid) {
          validFiles.push(f);
        } else {
          errors.push(val.error);
        }
      });

      if (errors.length > 0) {
        setError(errors.join(' | '));
      }

      if (validFiles.length > 0) {
        setFiles(validFiles);
      }
    } else {
      const targetFile = selectedFileList[0];
      const val = validateFile(targetFile);
      if (val.valid) {
        setFile(targetFile);
        const objectUrl = URL.createObjectURL(targetFile);
        setPreviewUrl(objectUrl);

        // Read image dimensions
        const img = new Image();
        img.onload = () => {
          setOriginalDetails({
            name: targetFile.name,
            size: targetFile.size,
            width: img.width,
            height: img.height,
            type: targetFile.type.split('/')[1].toUpperCase()
          });
        };
        img.src = objectUrl;
      } else {
        setError(val.error);
      }
    }
  };

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processSelectedFiles(e.dataTransfer.files);
    }
  }, [isBatchMode]);

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      processSelectedFiles(e.target.files);
    }
  };

  const handleClearSingle = (e) => {
    e.stopPropagation();
    setFile(null);
    setPreviewUrl(null);
    setOriginalDetails(null);
    setError(null);
  };

  const handleClearBatch = (e) => {
    e.stopPropagation();
    setFiles([]);
    setError(null);
  };

  const formatSize = (bytes) => {
    if (!bytes) return '0 KB';
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  };

  return (
    <div className="w-full">
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`w-full aspect-[4/3] md:aspect-[16/10] rounded-3xl flex flex-col items-center justify-center border-2 border-dashed relative overflow-hidden transition-all duration-500 cursor-pointer ${
          isDragActive
            ? 'border-accent-blue bg-accent-blue/5 shadow-[0_0_30px_rgba(59,130,246,0.15)] scale-[0.99]'
            : (isBatchMode ? files.length > 0 : previewUrl)
            ? 'border-glass-border bg-dark-panel/40'
            : 'border-glass-border bg-dark-panel/20 hover:border-accent-blue/40 hover:bg-accent-blue/2'
        }`}
        onClick={() => document.getElementById('image-upload').click()}
      >
        <input
          type="file"
          id="image-upload"
          className="hidden"
          multiple={isBatchMode}
          accept=".png,.jpg,.jpeg,.webp,.avif"
          onChange={handleChange}
        />

        {/* 1. Batch mode files preview display */}
        {isBatchMode && files.length > 0 ? (
          <div className="w-full h-full p-6 flex flex-col justify-between relative overflow-y-auto">
            <div className="space-y-2 max-h-[75%] overflow-y-auto pr-1">
              <div className="flex items-center gap-2 mb-2 text-xs font-bold text-accent-blue uppercase tracking-wider">
                <Files className="w-4 h-4" /> Batch Images Uploaded ({files.length})
              </div>
              {files.map((f, i) => (
                <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/5 text-xs">
                  <span className="text-slate-200 truncate max-w-[70%] font-medium">{f.name}</span>
                  <span className="text-slate-500 font-mono flex-shrink-0">{formatSize(f.size)}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between mt-4 pt-3 border-t border-glass-border">
              <span className="text-[11px] text-slate-400 font-medium">
                Total batch size: {formatSize(files.reduce((acc, curr) => acc + curr.size, 0))}
              </span>
              <button
                onClick={handleClearBatch}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 text-xs font-semibold transition"
              >
                <X className="w-3.5 h-3.5" /> Clear list
              </button>
            </div>
          </div>
        ) : !isBatchMode && previewUrl ? (
          /* 2. Single image mode preview display */
          <div className="w-full h-full relative group">
            <img
              src={previewUrl}
              alt="Source Upload"
              className="w-full h-full object-contain p-4 transition duration-500 group-hover:scale-[1.01]"
            />
            <div className="absolute inset-0 -z-10 bg-cover bg-center filter blur-xl opacity-20 scale-110" style={{ backgroundImage: `url(${previewUrl})` }} />

            <div className="absolute bottom-4 left-4 right-4 bg-dark-bg/85 backdrop-blur-md border border-glass-border p-3 rounded-2xl flex items-center justify-between shadow-lg">
              <div className="flex items-center gap-2 overflow-hidden">
                <FileImage className="w-4 h-4 text-accent-blue flex-shrink-0" />
                <span className="text-xs font-medium text-slate-200 truncate pr-2">{file?.name}</span>
              </div>
              <button
                onClick={handleClearSingle}
                className="w-8 h-8 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          /* 3. Empty placeholder view */
          <div className="flex flex-col items-center text-center p-8 space-y-4 pointer-events-none">
            <div className="w-16 h-16 rounded-2xl bg-white/5 border border-glass-border flex items-center justify-center text-slate-400 shadow-inner group-hover:text-accent-blue transition-colors">
              <Upload className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-200">
                Drag & drop {isBatchMode ? 'images' : 'your image'} here, or <span className="text-accent-blue font-bold">browse</span>
              </p>
              <p className="text-xs text-slate-500">
                Supports PNG, JPG, JPEG, WebP, AVIF up to 10MB each {isBatchMode ? '(Max 10 files)' : ''}
              </p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-rose-300 font-medium leading-relaxed">{error}</p>
        </div>
      )}
    </div>
  );
};

export default UploadZone;
