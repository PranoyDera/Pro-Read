'use client';

import React from 'react';
import {
  X,
  BookOpen,
  BookCopy,
  ArrowRight,
  Sparkles,
  Layers,
  Feather
} from 'lucide-react';

interface CreateChoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectStandalone: () => void;
  onSelectSeries: () => void;
}

export default function CreateChoiceModal({
  isOpen,
  onClose,
  onSelectStandalone,
  onSelectSeries
}: CreateChoiceModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-[#0c1222] border border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden relative my-6">
        {/* Ambient Top Glow */}
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-96 h-36 bg-gradient-to-r from-amber-500/10 via-cyan-500/10 to-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="p-6 pb-4 border-b border-slate-800/80 flex items-start justify-between relative">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500 via-amber-400 to-cyan-400 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-500/20 font-bold">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                Choose Creation Flow
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Select whether you want to craft a self-contained story or build an episodic series.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Options Selection Body */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Option A: Standalone Story */}
          <div
            onClick={onSelectStandalone}
            className="group relative bg-slate-950/70 hover:bg-slate-950 border border-slate-800 hover:border-amber-500/50 rounded-xl p-6 transition-all duration-300 hover:shadow-2xl hover:shadow-amber-500/10 cursor-pointer flex flex-col justify-between overflow-hidden text-left"
          >
            <div className="absolute top-0 right-0 w-28 h-28 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/15 transition-all duration-500" />
            
            <div>
              <div className="w-12 h-12 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-amber-500 group-hover:text-slate-950 transition-all duration-300">
                <Feather className="w-6 h-6" />
              </div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                  Option A
                </span>
                <span className="bg-amber-500/10 text-amber-300 text-[10px] px-2 py-0.5 rounded-full font-semibold border border-amber-500/20">
                  Direct Editor
                </span>
              </div>
              <h4 className="text-lg font-bold text-white group-hover:text-amber-400 transition-colors mb-2">
                Create Standalone Story
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Open the editor immediately to write a complete single-part story, article, or narrative piece with instant autosave.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-semibold text-amber-400 group-hover:translate-x-1 transition-transform">
              <span>Open Story Editor</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Option B: Series */}
          <div
            onClick={onSelectSeries}
            className="group relative bg-slate-950/70 hover:bg-slate-950 border border-slate-800 hover:border-cyan-500/50 rounded-xl p-6 transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-500/10 cursor-pointer flex flex-col justify-between overflow-hidden text-left"
          >
            <div className="absolute top-0 right-0 w-28 h-28 bg-cyan-500/5 rounded-full blur-2xl group-hover:bg-cyan-500/15 transition-all duration-500" />
            
            <div>
              <div className="w-12 h-12 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-cyan-500 group-hover:text-slate-950 transition-all duration-300">
                <BookCopy className="w-6 h-6" />
              </div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                  Option B
                </span>
                <span className="bg-cyan-500/10 text-cyan-300 text-[10px] px-2 py-0.5 rounded-full font-semibold border border-cyan-500/20">
                  Episodic Collection
                </span>
              </div>
              <h4 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors mb-2">
                Create Your Own Series
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Establish an overarching universe or serial saga. Set title, synopsis, genre, cover art, and organize multiple story chapters.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-semibold text-cyan-400 group-hover:translate-x-1 transition-transform">
              <span>Setup Series</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Footer info note */}
        <div className="px-6 py-3 bg-slate-950/50 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500">
          <span>You can always link stories to your created series at any time.</span>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
