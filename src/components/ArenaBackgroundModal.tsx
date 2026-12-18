import React, { useRef, useState } from 'react';
import { X, Upload, ImagePlus, Trash2, Check, Sparkles } from 'lucide-react';

export interface UploadedArenaBackground {
  id: string;
  name: string;
  dataUrl: string;
}

interface ArenaBackgroundModalProps {
  isOpen: boolean;
  onClose: () => void;
  backgrounds: UploadedArenaBackground[];
  activeBackgroundUrl: string | null;
  backgroundFit: 'cover' | 'contain' | 'stretch';
  onUploadImages: (items: UploadedArenaBackground[]) => void;
  onSelectBackground: (dataUrl: string | null) => void;
  onDeleteBackground: (id: string) => void;
  onChangeFit: (fit: 'cover' | 'contain' | 'stretch') => void;
}

export const ArenaBackgroundModal: React.FC<ArenaBackgroundModalProps> = ({
  isOpen,
  onClose,
  backgrounds,
  activeBackgroundUrl,
  backgroundFit,
  onUploadImages,
  onSelectBackground,
  onDeleteBackground,
  onChangeFit,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  if (!isOpen) return null;

  const readFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) return;

    Promise.all(
      imageFiles.map(
        (file) =>
          new Promise<UploadedArenaBackground | null>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => {
              if (typeof reader.result === 'string') {
                resolve({
                  id: `bg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
                  name: file.name.replace(/\.[^/.]+$/, '') || 'Custom Background',
                  dataUrl: reader.result,
                });
              } else {
                resolve(null);
              }
            };
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
          })
      )
    ).then((results) => {
      const valid = results.filter((r): r is UploadedArenaBackground => Boolean(r));
      if (valid.length > 0) {
        onUploadImages(valid);
        onSelectBackground(valid[0].dataUrl);
      }
    });
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-slate-900 border border-slate-700/90 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center">
              <ImagePlus className="w-4 h-4 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white leading-tight">
                Arena Background Studio
              </h2>
              <p className="text-[11px] text-slate-400">
                Upload one or more images and pick one as the live battle arena background
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Upload Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              readFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
              isDragOver
                ? 'border-cyan-400 bg-cyan-950/40 scale-[1.01]'
                : 'border-slate-700 hover:border-cyan-500/60 bg-slate-950/50 hover:bg-slate-950/80'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                readFiles(e.target.files);
                e.target.value = '';
              }}
            />
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-cyan-500/15 border border-cyan-500/35 flex items-center justify-center">
                <Upload className="w-5 h-5 text-cyan-400" />
              </div>
              <div className="text-xs font-semibold text-slate-200">
                Click to upload images or drag &amp; drop here
              </div>
              <div className="text-[11px] text-slate-400">
                Supports PNG, JPG, GIF, WebP — upload multiple images to switch anytime
              </div>
            </div>
          </div>

          {/* Image Fit Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/60 border border-slate-800 rounded-xl px-3.5 py-2.5">
            <span className="text-xs font-semibold text-slate-300">Background Fit Mode</span>
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-xs">
              {(
                [
                  { value: 'cover', label: 'Cover (Fill)' },
                  { value: 'contain', label: 'Contain (Fit)' },
                  { value: 'stretch', label: 'Stretch' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeFit(opt.value)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                    backgroundFit === opt.value
                      ? 'bg-cyan-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Gallery */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Available Backgrounds ({backgrounds.length + 1})
              </h3>
              {activeBackgroundUrl && (
                <button
                  type="button"
                  onClick={() => onSelectBackground(null)}
                  className="text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 cursor-pointer"
                >
                  Reset to Default Grid
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {/* Default Cyan Arena Card */}
              <div
                onClick={() => onSelectBackground(null)}
                className={`group relative rounded-xl overflow-hidden border-2 cursor-pointer transition-all bg-[#083344] aspect-video flex flex-col items-center justify-center ${
                  activeBackgroundUrl === null
                    ? 'border-cyan-400 ring-2 ring-cyan-400/30 shadow-lg'
                    : 'border-slate-800 hover:border-slate-600'
                }`}
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(34,211,238,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.16) 1px, transparent 1px)',
                  backgroundSize: '18px 18px',
                }}
              >
                <Sparkles className="w-5 h-5 text-cyan-300 mb-1" />
                <span className="text-[11px] font-bold text-cyan-100">Default Cyan Grid</span>
                {activeBackgroundUrl === null && (
                  <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center shadow">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                )}
              </div>

              {/* Uploaded Backgrounds */}
              {backgrounds.map((bg) => {
                const isActive = activeBackgroundUrl === bg.dataUrl;
                return (
                  <div
                    key={bg.id}
                    onClick={() => onSelectBackground(bg.dataUrl)}
                    className={`group relative rounded-xl overflow-hidden border-2 cursor-pointer transition-all bg-slate-950 aspect-video ${
                      isActive
                        ? 'border-cyan-400 ring-2 ring-cyan-400/30 shadow-lg'
                        : 'border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <img
                      src={bg.dataUrl}
                      alt={bg.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-2 py-1.5 flex items-center justify-between gap-1">
                      <span className="text-[10px] font-semibold text-white truncate">
                        {bg.name}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteBackground(bg.id);
                        }}
                        title="Remove image"
                        className="p-1 rounded bg-black/50 hover:bg-rose-600 text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                    {isActive && (
                      <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center shadow">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-800 bg-slate-950/60 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
