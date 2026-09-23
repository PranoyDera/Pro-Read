'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  BookCopy,
  Layers,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { SeriesItem } from '@/app/Service/SeriesService';
import SeriesStoriesModal from './SeriesStoriesModal';

interface SeriesCardProps {
  series: SeriesItem;
  onClick?: () => void;
  onSelectStory?: (storyId: string | number) => void;
  onSeriesUpdated?: () => void;
}

export const SeriesCard: React.FC<SeriesCardProps> = ({
  series,
  onClick,
  onSelectStory,
  onSeriesUpdated
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const formattedDate = series.created_at
    ? new Date(series.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : 'Recent';

  const rawCount = series.stories_count ?? series.total_stories;
  const storyCount = typeof rawCount !== 'undefined' && rawCount !== null
    ? Number(rawCount) || 0
    : (Array.isArray(series.stories) ? series.stories.length : 0);

  const [imageError, setImageError] = useState(false);
  const hasCover = Boolean(series.cover_pic && series.cover_pic.trim() !== '' && !imageError);

  const handleCardClick = () => {
    if (onClick) {
      onClick();
    } else {
      setIsModalOpen(true);
    }
  };

  return (
    <>
      <div
        onClick={handleCardClick}
        className="group h-[240px] sm:h-[220px] w-full rounded-[8px] border border-white/10 bg-[#0b1223] overflow-hidden shadow-lg hover:border-cyan-500/40 transition-all flex flex-col sm:flex-row cursor-pointer"
      >
        {/* Series Cover Art */}
        <div className="sm:w-48 h-44 sm:h-full relative overflow-hidden shrink-0 bg-gradient-to-br from-cyan-950/80 via-slate-900 to-blue-950/70 flex items-center justify-center">
          {hasCover ? (
            <Image
              src={series.cover_pic!}
              alt={series.title || 'Series cover'}
              fill
              sizes="(max-width: 640px) 100vw, 192px"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              onError={() => setImageError(true)}
              unoptimized
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-4 text-cyan-400/50">
              <BookCopy className="w-12 h-12 mb-2 stroke-1" />
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                No Cover Art
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-black/80 via-transparent to-transparent pointer-events-none" />

          {/* Genre Pill */}
          <span className="absolute top-3 left-3 bg-cyan-600/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-md tracking-wider uppercase shadow-md z-10">
            {series.genre || 'General'}
          </span>

          {/* Stories Count Badge */}
          <span className="absolute bottom-3 left-3 bg-slate-900/90 border border-cyan-500/30 text-cyan-300 text-[10px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-md z-10 backdrop-blur-sm">
            <Layers className="w-3 h-3 text-cyan-400" />
            {storyCount} {storyCount === 1 ? 'Chapter' : 'Stories'}
          </span>
        </div>

        {/* Series Content Details */}
        <div className="p-5 flex-1 flex flex-col justify-between overflow-hidden">
          <div className="space-y-1.5">
            <div>
              <span className="text-[10px] font-bold tracking-widest text-cyan-400 uppercase">
                Series Collection
              </span>
              <h4 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors truncate mt-0.5">
                {series.title}
              </h4>
            </div>

            <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
              {series.description || 'No detailed series synopsis provided yet.'}
            </p>
          </div>

          {/* Card Footer Metadata */}
          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              <span>Created {formattedDate}</span>
            </div>

            <div className="flex items-center gap-1 text-xs font-semibold text-cyan-400 group-hover:translate-x-1 transition-transform">
              <span>View Series</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>

      {/* Series Stories Modal (Fetches getSingleSeries and shows stories in a grid) */}
      <SeriesStoriesModal
        seriesId={series.id}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelectStory={onSelectStory}
        onSeriesUpdated={onSeriesUpdated}
      />
    </>
  );
};
