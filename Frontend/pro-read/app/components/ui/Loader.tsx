'use client';

import React from 'react';
import { Loader2, Sparkles } from 'lucide-react';

interface LoaderProps {
  title?: string;
  subtitle?: string;
  fullScreen?: boolean;
  className?: string;
}

export const Loader: React.FC<LoaderProps> = ({
  title = 'Loading...',
  subtitle = 'Please wait while we load your content.',
  fullScreen = true,
  className = '',
}) => {
  const content = (
    <div className={`relative z-10 flex flex-col items-center gap-6 p-8 max-w-sm w-full mx-auto text-center ${className}`}>
      {/* Animated Spinner & Icon Graphic */}
      <div className="relative flex items-center justify-center">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-amber-500/20 via-cyan-500/20 to-purple-500/20 border border-white/10 flex items-center justify-center shadow-2xl backdrop-blur-xl">
          <Sparkles className="w-9 h-9 text-amber-400 animate-pulse" />
        </div>
        <div className="absolute -inset-2 rounded-3xl border border-cyan-500/20 animate-spin [animation-duration:6s] pointer-events-none"></div>
        <Loader2 className="absolute -top-1 -right-1 w-6 h-6 text-cyan-400 animate-spin" />
      </div>

      <div className="space-y-2">
        <h3 className="text-xl font-bold bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
          {title}
        </h3>
        {subtitle && (
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>

      {/* Subtle Animated Progress Bar */}
      <div className="w-48 h-1 bg-slate-900 rounded-full overflow-hidden border border-white/5">
        <div className="h-full bg-gradient-to-r from-amber-500 via-cyan-500 to-purple-500 rounded-full w-2/3 animate-pulse"></div>
      </div>
    </div>
  );

  if (!fullScreen) {
    return content;
  }

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col items-center justify-center relative overflow-hidden selection:bg-amber-500 selection:text-slate-950">
      {/* Background Decorative Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/3 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-700"></div>
      </div>

      {content}
    </div>
  );
};

export default Loader;
