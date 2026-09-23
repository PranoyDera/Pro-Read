'use client';

import React, { useState, useRef } from 'react';
import {
  BookCopy,
  Sparkles,
  X,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Tag,
  ArrowRight,
  Plus,
  BookOpen
} from 'lucide-react';
import { createSeries, SeriesItem } from '@/app/Service/SeriesService';

interface CreateSeriesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSeriesCreated?: (series: SeriesItem) => void;
}

const AVAILABLE_GENRES = [
  'Fantasy',
  'Sci-Fi',
  'Mystery',
  'Thriller',
  'Romance',
  'Adventure',
  'Horror',
  'Historical Fiction',
  'Cyberpunk',
  'Dystopian',
  'Supernatural',
  'Drama',
  'Poetry',
  'Non-Fiction',
  'Philosophy'
];

export default function CreateSeriesModal({
  isOpen,
  onClose,
  onSeriesCreated
}: CreateSeriesModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [genre, setGenre] = useState('Fantasy');
  const [customGenre, setCustomGenre] = useState('');
  const [coverPicFile, setCoverPicFile] = useState<File | null>(null);
  const [coverPicPreview, setCoverPicPreview] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setCoverPicFile(file);
      const url = URL.createObjectURL(file);
      setCoverPicPreview(url);
    }
  };

  const handleResetForm = () => {
    setTitle('');
    setDescription('');
    setGenre('Fantasy');
    setCustomGenre('');
    setCoverPicFile(null);
    setCoverPicPreview(null);
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleClose = () => {
    if (isLoading) return;
    handleResetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMessage('Please enter a series title');
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage(null);

      const finalGenre = customGenre.trim() || genre;

      const res = await createSeries({
        title: title.trim(),
        description: description.trim() || undefined,
        genre: finalGenre,
        coverPic: coverPicFile
      });

      setSuccessMessage('Series created successfully!');
      if (onSeriesCreated && res?.series) {
        onSeriesCreated(res.series);
      }

      setTimeout(() => {
        handleClose();
      }, 1200);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to create series. Please make sure you are logged in as an author.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-[#0c1222] border border-cyan-500/20 w-full max-w-xl rounded-2xl shadow-2xl shadow-cyan-500/10 overflow-hidden relative my-6">
        {/* Ambient Glow */}
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-64 h-32 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800/80 flex items-start justify-between relative">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-500 text-slate-950 flex items-center justify-center shadow-lg shadow-cyan-500/20 font-bold">
              <BookCopy className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                Create Your Series
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
                  Episodic Saga
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Group interconnected stories, chapters, or volumes into a unified series.
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            disabled={isLoading}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/80 transition-colors disabled:opacity-40"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Series Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                Series Title <strong className="text-cyan-400">*</strong>
              </span>
              <span className="text-[11px] text-slate-500">{title.length}/100</span>
            </label>
            <input
              type="text"
              required
              maxLength={100}
              placeholder="e.g. Chronicles of Eldoria: Volume I"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-all"
            />
          </div>

          {/* Series Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                Series Synopsis &amp; Lore
              </span>
              <span className="text-[11px] text-slate-500">{description.length}/1000</span>
            </label>
            <textarea
              rows={3}
              maxLength={1000}
              placeholder="Summarize the overarching saga, characters, or the universe this series explores..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 transition-all resize-none"
            />
          </div>

          {/* Genre Selection */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-cyan-400" />
              <span>Primary Genre</span>
            </label>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
              {AVAILABLE_GENRES.map((g) => {
                const isSelected = genre === g && !customGenre;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setGenre(g);
                      setCustomGenre('');
                    }}
                    className={`text-xs px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-semibold shadow-sm shadow-cyan-500/20'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    {g}
                  </button>
                );
              })}
            </div>
            {/* Custom Genre Input */}
            <div className="pt-1">
              <input
                type="text"
                placeholder="Or specify custom genre (e.g. Grimdark Fantasy)..."
                value={customGenre}
                onChange={(e) => setCustomGenre(e.target.value)}
                className="w-full bg-slate-950/50 border border-slate-800/80 focus:border-cyan-500 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-600 focus:outline-none transition-all"
              />
            </div>
          </div>

          {/* Cover Picture Upload */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <UploadCloud className="w-3.5 h-3.5 text-cyan-400" />
              <span>Series Cover Art (Optional)</span>
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />

            {coverPicPreview ? (
              <div className="relative group rounded-xl overflow-hidden border border-cyan-500/30 h-36 bg-slate-950 flex items-center justify-center">
                <img
                  src={coverPicPreview}
                  alt="Cover preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 bg-slate-900/90 text-cyan-300 text-xs rounded-lg border border-cyan-500/30 hover:bg-slate-800"
                  >
                    Change Image
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCoverPicFile(null);
                      setCoverPicPreview(null);
                    }}
                    className="px-3 py-1.5 bg-rose-500/20 text-rose-300 text-xs rounded-lg border border-rose-500/30 hover:bg-rose-500/30"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-800 hover:border-cyan-500/40 rounded-xl p-4 text-center cursor-pointer bg-slate-950/40 hover:bg-slate-950/70 transition-all flex flex-col items-center justify-center gap-1.5"
              >
                <div className="w-9 h-9 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <div className="text-xs text-slate-300 font-medium">Click to upload cover image</div>
                <div className="text-[11px] text-slate-500">PNG, JPG, or WEBP up to 5MB</div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800/80">
            <button
              type="button"
              disabled={isLoading}
              onClick={handleClose}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !title.trim()}
              className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating Series...</span>
                </>
              ) : (
                <>
                  <BookCopy className="w-4 h-4" />
                  <span>Create Series</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
