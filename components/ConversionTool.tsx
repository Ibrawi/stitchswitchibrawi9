
import React, { useState, useCallback, useRef } from 'react';
import { Upload, FileDigit, Download, Loader2, CheckCircle, AlertCircle, X, ArrowRight, Eye } from 'lucide-react';
import { formats } from '../data/formats';
import { analyzeEmbroideryFile, performRealConversion, generatePreviewImage, EmbroideryMetadata, Stitch } from '../utils/binaryParsers';

interface ConversionToolProps {
  initialSource?: string;
  initialTarget?: string;
}

type Status = 'idle' | 'analyzing' | 'ready_to_convert' | 'converting' | 'success' | 'error';

const ConversionTool: React.FC<ConversionToolProps> = ({ initialSource = 'dst', initialTarget = 'pes' }) => {
  const [file, setFile] = useState<File | null>(null);
  const [metadata, setMetadata] = useState<EmbroideryMetadata | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [sourceFormat, setSourceFormat] = useState<string>(initialSource);
  const [targetFormat, setTargetFormat] = useState<string>(initialTarget);
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<{ url: string; filename: string; stitches: Stitch[] } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = async (selectedFile: File) => {
    setFile(selectedFile);
    setStatus('analyzing');
    setErrorMsg(null);
    setPreviewUrl(null); // Reset preview

    // Auto-detect format from extension
    const ext = '.' + selectedFile.name.split('.').pop()?.toLowerCase();
    const matchedFormat = formats.find(f => f.extensions.includes(ext));
    if (matchedFormat) {
      setSourceFormat(matchedFormat.slug);
      // Avoid same-format default
      if (matchedFormat.slug === targetFormat) {
        setTargetFormat(matchedFormat.slug === 'dst' ? 'pes' : 'dst');
      }
    }

    // Run Real Binary Analysis
    try {
      const data = await analyzeEmbroideryFile(selectedFile);
      setMetadata(data);
      
      // Generate Visual Preview
      const visual = await generatePreviewImage(data.stitches);
      setPreviewUrl(visual);

      setStatus('ready_to_convert');
    } catch (e) {
      console.error(e);
      // Even if analysis fails (complex format), allow conversion attempt
      setStatus('ready_to_convert');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  }, [targetFormat]);

  const handleConvert = async () => {
    if (!file) {
      setErrorMsg("Please upload a file first.");
      return;
    }

    if (sourceFormat === targetFormat) {
      setErrorMsg("Source and target formats cannot be the same.");
      return;
    }

    setStatus('converting');
    setErrorMsg(null);

    // Use requestAnimationFrame to ensure UI updates before heavy processing blocks thread
    requestAnimationFrame(async () => {
        try {
          // Perform the heavy binary work
          const conversionResult = await performRealConversion(file, targetFormat);
          setResult(conversionResult);
          
          // Generate new preview from the converted stitches to show the user exactly what they are downloading
          if (conversionResult.stitches && conversionResult.stitches.length > 0) {
             const resultPreview = await generatePreviewImage(conversionResult.stitches);
             setPreviewUrl(resultPreview);
          }

          setStatus('success');
        } catch (err) {
          console.error(err);
          setStatus('error');
          setErrorMsg("An unexpected error occurred during conversion.");
        }
    });
  };

  const resetTool = () => {
    setFile(null);
    setMetadata(null);
    setResult(null);
    setPreviewUrl(null);
    setStatus('idle');
    setErrorMsg(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const renderOptions = () => {
    const categories = {
      image: "Images (Digitize)",
      vector: "Vectors (Auto-Digitize)",
      home: "Home Machines",
      industrial: "Industrial Machines",
      quilting: "Quilting & Special",
      other: "Data & Output"
    };

    return Object.entries(categories).map(([catKey, catLabel]) => {
      const categoryFormats = formats.filter(f => f.category === catKey);
      if (categoryFormats.length === 0) return null;

      return (
        <optgroup key={catKey} label={catLabel}>
          {categoryFormats.map(f => (
            <option key={f.slug} value={f.slug}>
              {f.name} ({f.extensions[0]})
            </option>
          ))}
        </optgroup>
      );
    });
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
      
      {/* Header Bar */}
      <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex justify-between items-center">
        <h3 className="font-semibold text-slate-700 flex items-center gap-2">
          <FileDigit className="w-5 h-5 text-brand-600" />
          Converter Engine v2.0
        </h3>
        {status !== 'idle' && (
           <span className="text-xs font-mono text-slate-400">
             {status === 'analyzing' ? 'READING BINARY...' : status === 'converting' ? 'GENERATING...' : 'IDLE'}
           </span>
        )}
      </div>

      <div className="p-6 md:p-8">
        
        {/* Success State */}
        {status === 'success' && result ? (
          <div className="text-center py-8 animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
              <CheckCircle size={40} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">File Ready!</h2>
            <p className="text-slate-600 mb-8">
              Successfully converted to <span className="font-mono font-bold text-slate-800">{targetFormat.toUpperCase()}</span>.
            </p>
            
            {/* Result Preview Area */}
            {previewUrl && (
                <div className="mb-8 p-4 bg-slate-50 rounded-xl border border-slate-100 inline-block">
                    <p className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wide">Output Preview</p>
                    <img src={previewUrl} alt="Converted Preview" className="max-h-48 object-contain mx-auto" />
                </div>
            )}
            
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <a 
                href={result.url} 
                download={result.filename}
                className="flex items-center justify-center gap-2 bg-brand-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-brand-700 transition-all shadow-lg hover:shadow-brand-500/25"
              >
                <Download size={20} />
                Download {result.filename}
              </a>
              <button 
                onClick={resetTool}
                className="px-8 py-3 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Start Over
              </button>
            </div>
          </div>
        ) : (
          /* Processing State */
          <div className="space-y-8">
            
            {/* Format Selectors */}
            <div className="grid grid-cols-1 md:grid-cols-[1fr,auto,1fr] gap-4 items-end">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Input Format</label>
                <div className="relative">
                  <select 
                    value={sourceFormat}
                    onChange={(e) => setSourceFormat(e.target.value)}
                    disabled={status !== 'idle' && status !== 'ready_to_convert'}
                    className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-900 text-lg font-medium rounded-xl px-4 py-3 pr-8 focus:ring-2 focus:ring-brand-500 outline-none transition-all disabled:opacity-50"
                  >
                    {renderOptions()}
                  </select>
                </div>
              </div>

              <div className="hidden md:flex items-center justify-center pb-3 text-slate-300">
                <ArrowRight size={24} />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Output Format</label>
                <div className="relative">
                  <select 
                    value={targetFormat}
                    onChange={(e) => setTargetFormat(e.target.value)}
                    disabled={status !== 'idle' && status !== 'ready_to_convert'}
                    className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-900 text-lg font-medium rounded-xl px-4 py-3 pr-8 focus:ring-2 focus:ring-brand-500 outline-none transition-all disabled:opacity-50"
                  >
                    {renderOptions()}
                  </select>
                </div>
              </div>
            </div>

            {/* Drop Zone */}
            <div 
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onClick={() => status === 'idle' && fileInputRef.current?.click()}
              className={`
                relative border-2 border-dashed rounded-xl p-8 transition-all cursor-pointer min-h-[260px] flex flex-col items-center justify-center
                ${isDragging ? 'border-brand-500 bg-brand-50 scale-[1.01]' : 'border-slate-300 hover:border-brand-400 hover:bg-slate-50'}
                ${status === 'converting' || status === 'analyzing' ? 'pointer-events-none' : ''}
              `}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept={formats.map(f => f.extensions.join(',')).join(',')}
              />
              
              {file ? (
                <div className="w-full max-w-sm animate-in fade-in zoom-in duration-300">
                  <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6">
                    <div className="w-12 h-12 bg-brand-100 text-brand-600 rounded-lg flex items-center justify-center shrink-0">
                      <FileDigit size={24} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{file.name}</p>
                      <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                    {status !== 'converting' && status !== 'analyzing' && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); resetTool(); }}
                        className="p-2 text-slate-400 hover:text-red-500 rounded-full transition-colors"
                      >
                        <X size={18} />
                      </button>
                    )}
                  </div>

                  {/* Visual Preview */}
                  {status !== 'analyzing' && previewUrl && (
                    <div className="mb-6 relative group">
                        <div className="bg-slate-100 rounded-xl overflow-hidden border border-slate-200 flex justify-center items-center p-4 min-h-[200px]">
                            <img src={previewUrl} alt="Stitch Preview" className="max-w-full max-h-[250px] object-contain drop-shadow-md" />
                        </div>
                        <div className="absolute top-2 right-2 bg-black/50 text-white text-[10px] font-bold px-2 py-1 rounded backdrop-blur-sm flex items-center gap-1">
                            <Eye size={10} /> PREVIEW
                        </div>
                    </div>
                  )}

                  {/* Header Reader / Console Output */}
                  {status !== 'analyzing' && metadata && (
                     <div className="bg-slate-900 text-slate-300 rounded-lg p-4 font-mono text-xs text-left shadow-inner space-y-2 animate-in slide-in-from-bottom-2">
                       <div className="flex justify-between border-b border-slate-700 pb-2 mb-2">
                         <span className="font-bold text-slate-100">FILE INSPECTOR</span>
                         <span className="text-brand-400">● LIVE</span>
                       </div>
                       <div className="flex justify-between">
                         <span>DETECTED FORMAT:</span>
                         <span className="text-white font-bold">{metadata.format}</span>
                       </div>
                       <div className="flex justify-between">
                         <span>STITCH COUNT:</span>
                         <span className="text-white font-bold">{metadata.stitchCount > 0 ? metadata.stitchCount.toLocaleString() : 'N/A'}</span>
                       </div>
                       <div className="flex justify-between">
                         <span>COLOR CHANGES:</span>
                         <span className="text-white font-bold">{metadata.colors !== undefined ? metadata.colors : 'N/A'}</span>
                       </div>
                       {metadata.label && (
                         <div className="flex justify-between">
                           <span>INTERNAL LABEL:</span>
                           <span className="text-white font-bold truncate max-w-[150px]">{metadata.label}</span>
                         </div>
                       )}
                     </div>
                  )}

                  {/* Processing Overlays */}
                  {(status === 'analyzing' || status === 'converting') && (
                    <div className="absolute inset-0 bg-white/80 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center rounded-xl">
                      <Loader2 className="w-10 h-10 text-brand-600 animate-spin mb-4" />
                      <p className="font-bold text-slate-800 mb-2 text-lg">
                        {status === 'analyzing' ? 'Reading Headers...' : 'Processing Binary...'}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center">
                  <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Upload size={32} />
                  </div>
                  <h4 className="text-lg font-bold text-slate-900 mb-1">
                    Drag & drop your file
                  </h4>
                  <p className="text-sm text-slate-500 max-w-xs mx-auto mb-4">
                    or click to browse
                  </p>
                  <div className="flex gap-2 justify-center text-xs text-slate-400">
                    <span className="bg-slate-100 px-2 py-1 rounded">DST</span>
                    <span className="bg-slate-100 px-2 py-1 rounded">PES</span>
                    <span className="bg-slate-100 px-2 py-1 rounded">JEF</span>
                    <span className="bg-slate-100 px-2 py-1 rounded">+40 More</span>
                  </div>
                </div>
              )}
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="bg-red-50 text-red-700 p-4 rounded-xl flex items-start gap-3 text-sm animate-in slide-in-from-top-2 border border-red-100">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span className="font-medium">{errorMsg}</span>
              </div>
            )}

            {/* CTA */}
            <button
              onClick={handleConvert}
              disabled={!file || (status !== 'idle' && status !== 'ready_to_convert')}
              className={`
                w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-all
                ${!file || (status !== 'idle' && status !== 'ready_to_convert')
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' 
                  : 'bg-brand-600 text-white hover:bg-brand-700 hover:shadow-brand-500/25 hover:-translate-y-0.5'
                }
              `}
            >
              Convert to {targetFormat.toUpperCase()}
            </button>

          </div>
        )}
      </div>
    </div>
  );
};

export default ConversionTool;
