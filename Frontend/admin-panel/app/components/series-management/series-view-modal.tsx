"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Clock,
  Heart,
  MessageSquare,
  Eye,
  Calendar,
  User,
  BookOpen,
  Loader2,
  Layers,
  Sparkles,
} from "lucide-react";
import { Button } from "@/app/components/ui/button";
import {
  AdminSeriesDetail,
  getSingleSeries,
} from "@/app/service/series-service";
import { toast } from "@/app/components/ui/toast";

interface SeriesViewModalProps {
  seriesId: number | null;
  isOpen: boolean;
  onClose: () => void;
  onSeriesUpdated?: () => void;
}

export function SeriesViewModal({
  seriesId,
  isOpen,
  onClose,
}: SeriesViewModalProps) {
  const [series, setSeries] = useState<AdminSeriesDetail | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"overview" | "stories">("overview");

  useEffect(() => {
    if (!isOpen || !seriesId) {
      setSeries(null);
      return;
    }

    let isMounted = true;
    const fetchDetails = async () => {
      setIsLoading(true);
      try {
        const seriesData = await getSingleSeries(seriesId);
        if (isMounted) {
          setSeries(seriesData);
        }
      } catch (err: any) {
        toast.add({
          title: "Failed to load series details",
          description: err.message || "Could not retrieve series information.",
          type: "error",
          timeout: 4000,
        });
        onClose();
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchDetails();

    return () => {
      isMounted = false;
    };
  }, [isOpen, seriesId, onClose]);

  if (!isOpen) return null;

  // Aggregate stats across all stories in series
  const totalReads =
    series?.stories?.reduce((acc, s) => acc + (s.reads_count || 0), 0) || 0;
  const totalLikes =
    series?.stories?.reduce((acc, s) => acc + (s.likes_count || 0), 0) || 0;
  const totalComments =
    series?.stories?.reduce((acc, s) => acc + (s.comments_count || 0), 0) || 0;
  const storiesList = series?.stories || [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white border border-neutral-300 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 bg-neutral-50/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-neutral-900 text-white flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-950 flex items-center gap-2">
                Series Details
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold border border-emerald-300">
                  Active
                </span>
              </h3>
              <p className="text-xs text-neutral-500">
                {series ? `ID: #${series.id}` : "Loading details..."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 hover:bg-neutral-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="flex items-center border-b border-neutral-200 px-6 gap-2 bg-white">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === "overview"
                ? "border-neutral-950 text-neutral-950"
                : "border-transparent text-neutral-500 hover:text-neutral-800"
            }`}
          >
            Overview & Summary
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("stories")}
            className={`py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === "stories"
                ? "border-neutral-950 text-neutral-950"
                : "border-transparent text-neutral-500 hover:text-neutral-800"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-neutral-600" />
            <span>Stories in Series</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold bg-neutral-100 text-neutral-800 border border-neutral-300">
              {storiesList.length}
            </span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 text-neutral-500 gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-neutral-700" />
              <span className="text-xs">Fetching series details from server...</span>
            </div>
          ) : !series ? (
            <div className="text-center py-12 text-neutral-500 text-xs">
              No series data found.
            </div>
          ) : activeTab === "overview" ? (
            <>
              {/* Cover Pic & Key Meta */}
              <div className="flex flex-col sm:flex-row gap-5">
                {series.cover_pic ? (
                  <div className="w-full sm:w-44 h-48 rounded-lg overflow-hidden border border-neutral-200 bg-neutral-100 shrink-0">
                    <img
                      src={series.cover_pic}
                      alt={series.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-full sm:w-44 h-48 rounded-lg border border-neutral-200 bg-neutral-100 flex flex-col items-center justify-center shrink-0 text-neutral-400 gap-2">
                    <Layers className="w-8 h-8" />
                    <span className="text-[11px] text-neutral-500">No cover image</span>
                  </div>
                )}
                <div className="flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <span className="inline-block rounded border border-neutral-300 bg-neutral-100 px-2 py-0.5 text-xs text-neutral-800 font-semibold mb-1.5">
                      {series.genre || "General"}
                    </span>
                    <h2 className="text-lg font-bold text-neutral-950 leading-snug">
                      {series.title}
                    </h2>
                    <div className="flex items-center gap-2 text-xs text-neutral-600 mt-2">
                      <User className="w-3.5 h-3.5 text-neutral-400" />
                      <span className="font-semibold text-neutral-900">{series.author_name || "Unknown"}</span>
                      <span>({series.author_email || "No email"})</span>
                    </div>
                  </div>

                  {/* Metrics Badges */}
                  <div className="grid grid-cols-4 gap-2 pt-2 border-t border-neutral-100">
                    <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-2 text-center">
                      <div className="flex items-center justify-center gap-1 text-[11px] text-neutral-500">
                        <Layers className="w-3 h-3" /> Stories
                      </div>
                      <div className="text-sm font-bold text-neutral-950 font-mono mt-0.5">
                        {storiesList.length} / 10
                      </div>
                    </div>
                    <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-2 text-center">
                      <div className="flex items-center justify-center gap-1 text-[11px] text-neutral-500">
                        <Eye className="w-3 h-3" /> Reads
                      </div>
                      <div className="text-sm font-bold text-neutral-950 font-mono mt-0.5">
                        {totalReads}
                      </div>
                    </div>
                    <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-2 text-center">
                      <div className="flex items-center justify-center gap-1 text-[11px] text-neutral-500">
                        <Heart className="w-3 h-3 text-rose-500" /> Likes
                      </div>
                      <div className="text-sm font-bold text-neutral-950 font-mono mt-0.5">
                        {totalLikes}
                      </div>
                    </div>
                    <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-2 text-center">
                      <div className="flex items-center justify-center gap-1 text-[11px] text-neutral-500">
                        <MessageSquare className="w-3 h-3 text-blue-500" /> Comments
                      </div>
                      <div className="text-sm font-bold text-neutral-950 font-mono mt-0.5">
                        {totalComments}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Series Description / Synopsis */}
              <div className="space-y-1.5 pt-2 border-t border-neutral-200">
                <label className="text-xs font-semibold text-neutral-700 uppercase tracking-wider">
                  Series Description / Synopsis
                </label>
                <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-xs text-neutral-800 leading-relaxed max-h-72 overflow-y-auto font-sans">
                  {series.description ? (
                    <div className="whitespace-pre-wrap">{series.description}</div>
                  ) : (
                    <span className="text-neutral-400 italic">No description provided for this series.</span>
                  )}
                </div>
              </div>

              {/* Additional Meta Info */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs text-neutral-600 border-t border-neutral-200">
                <div>
                  <span className="font-semibold text-neutral-900 block">Genre:</span>
                  <span>{series.genre || "General"}</span>
                </div>
                <div>
                  <span className="font-semibold text-neutral-900 block">Total Attached:</span>
                  <span>{storiesList.length} stories</span>
                </div>
                <div>
                  <span className="font-semibold text-neutral-900 block">Created At:</span>
                  <span>
                    {series.created_at
                      ? new Date(series.created_at).toLocaleDateString()
                      : "N/A"}
                  </span>
                </div>
              </div>
            </>
          ) : (
            /* Stories in Series Tab */
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-200">
                <div>
                  <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">
                    Attached Stories ({storiesList.length})
                  </h4>
                  <p className="text-[11px] text-neutral-500">
                    Stories linked to this series in sequential order
                  </p>
                </div>
              </div>

              {storiesList.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center text-neutral-500 gap-2 border border-dashed border-neutral-300 rounded-lg">
                  <BookOpen className="w-8 h-8 text-neutral-400" />
                  <span className="text-xs font-semibold text-neutral-800">
                    No stories attached yet
                  </span>
                  <span className="text-[11px] text-neutral-500">
                    The author has not added any stories to this series.
                  </span>
                </div>
              ) : (
                <div className="space-y-3">
                  {storiesList.map((story, index) => (
                    <div
                      key={story.id}
                      className="border border-neutral-200 rounded-lg p-3.5 bg-neutral-50/70 hover:border-neutral-300 transition-colors flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-6 h-6 rounded-full bg-neutral-900 text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
                          {index + 1}
                        </div>
                        {story.cover_pic && (
                          <img
                            src={story.cover_pic}
                            alt={story.title}
                            className="w-10 h-10 rounded object-cover border border-neutral-200 shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <h5 className="text-xs font-bold text-neutral-950 truncate">
                            {story.title}
                          </h5>
                          <div className="flex items-center gap-2 text-[11px] text-neutral-500 mt-0.5">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {story.read_time}
                            </span>
                            <span>•</span>
                            <span className="font-mono">#{story.id}</span>
                            <span>•</span>
                            <span className="capitalize">{story.status}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-neutral-600 font-mono shrink-0">
                        <span className="flex items-center gap-1" title="Reads">
                          <Eye className="w-3.5 h-3.5 text-neutral-400" />
                          {story.reads_count || 0}
                        </span>
                        <span className="flex items-center gap-1" title="Likes">
                          <Heart className="w-3.5 h-3.5 text-rose-500" />
                          {story.likes_count || 0}
                        </span>
                        <span className="flex items-center gap-1" title="Comments">
                          <MessageSquare className="w-3.5 h-3.5 text-blue-500" />
                          {story.comments_count || 0}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-neutral-200 bg-neutral-50">
          <div className="text-xs text-neutral-500">
            {series && `Total Stories: ${storiesList.length} of 10 maximum`}
          </div>
          <Button
            variant="default"
            size="sm"
            onClick={onClose}
            className="bg-neutral-900 text-white hover:bg-neutral-800 text-xs font-semibold px-4 cursor-pointer"
          >
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
