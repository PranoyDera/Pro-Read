"use client";

import React, { useEffect, useState, useMemo } from "react";
import { X, Search, Check, Layers, Library, Loader2, BookOpen } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { getAllSeries, AdminSeries } from "@/app/service/series-service";
import { toast } from "@/app/components/ui/toast";

interface AddSeriesModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCuratedIds: number[];
  onAddSeries: (newIds: number[]) => void;
}

export function AddSeriesModal({
  isOpen,
  onClose,
  currentCuratedIds,
  onAddSeries,
}: AddSeriesModalProps) {
  const [availableSeries, setAvailableSeries] = useState<AdminSeries[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  useEffect(() => {
    if (!isOpen) {
      setSelectedIds([]);
      setSearch("");
      return;
    }

    const fetchAll = async () => {
      setIsLoading(true);
      try {
        const res = await getAllSeries({ limit: 100 });
        setAvailableSeries(res.series || []);
      } catch (err: any) {
        toast.add({
          title: "Failed to load series",
          description: err.message || "Could not fetch existing series.",
          type: "error",
          timeout: 4000,
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchAll();
  }, [isOpen]);

  const filteredSeries = useMemo(() => {
    return availableSeries.filter((s) => {
      const q = search.toLowerCase().trim();
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        (s.author_name && s.author_name.toLowerCase().includes(q)) ||
        (s.genre && s.genre.toLowerCase().includes(q))
      );
    });
  }, [availableSeries, search]);

  const handleToggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirm = () => {
    if (selectedIds.length === 0) {
      onClose();
      return;
    }
    onAddSeries(selectedIds);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white border border-neutral-300 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 bg-neutral-50/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-neutral-900 text-white flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-950">Add Series to Curated Collection</h3>
              <p className="text-xs text-neutral-500">
                Select series to feature on the curated section.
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

        {/* Search */}
        <div className="p-4 border-b border-neutral-200 bg-white">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              placeholder="Search by series title, author, or genre..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-white border-neutral-300 text-neutral-950 placeholder:text-neutral-400"
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 divide-y divide-neutral-100 min-h-[300px]">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-16 text-neutral-500">
              <Loader2 className="w-6 h-6 animate-spin mb-2" />
              <p className="text-sm">Loading series...</p>
            </div>
          ) : filteredSeries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-neutral-500">
              <Library className="w-8 h-8 mb-2 text-neutral-400" />
              <p className="text-sm font-medium">No series found</p>
              <p className="text-xs text-neutral-400">Try adjusting your search query</p>
            </div>
          ) : (
            filteredSeries.map((s) => {
              const isAlreadyCurated = currentCuratedIds.includes(s.id);
              const isSelected = selectedIds.includes(s.id);

              return (
                <div
                  key={s.id}
                  onClick={() => {
                    if (!isAlreadyCurated) handleToggleSelect(s.id);
                  }}
                  className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                    isAlreadyCurated
                      ? "opacity-60 bg-neutral-50 cursor-not-allowed"
                      : isSelected
                      ? "bg-neutral-100 cursor-pointer border border-neutral-400"
                      : "hover:bg-neutral-50 cursor-pointer"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {s.cover_pic ? (
                      <div className="w-10 h-12 rounded overflow-hidden border border-neutral-200 bg-neutral-100 shrink-0">
                        <img
                          src={s.cover_pic}
                          alt={s.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-10 h-12 rounded border border-neutral-300 bg-neutral-100 flex items-center justify-center shrink-0 text-neutral-400">
                        <Library className="w-5 h-5 text-neutral-500" />
                      </div>
                    )}
                    <div>
                      <div className="text-sm font-semibold text-neutral-950 flex items-center gap-2">
                        {s.title}
                        {isAlreadyCurated && (
                          <span className="text-[10px] bg-neutral-200 text-neutral-700 font-medium px-2 py-0.5 rounded-full">
                            Already In Collection
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-neutral-500 flex items-center gap-2 mt-0.5">
                        <span>by {s.author_name || "Unknown"}</span>
                        <span>•</span>
                        <span className="border border-neutral-200 bg-white px-1.5 py-0.2 rounded text-[11px]">
                          {s.genre || "General"}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <BookOpen className="w-3 h-3" />
                          {s.stories_count || 0} stories
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    {isAlreadyCurated ? (
                      <span className="text-xs text-neutral-500 font-medium">Added</span>
                    ) : (
                      <div
                        className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                          isSelected
                            ? "bg-neutral-900 border-neutral-900 text-white"
                            : "border-neutral-400 bg-white"
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-neutral-200 bg-neutral-50">
          <span className="text-xs text-neutral-600 font-medium">
            {selectedIds.length} series selected
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClose} className="cursor-pointer">
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={selectedIds.length === 0}
              onClick={handleConfirm}
              className="bg-neutral-900 text-white hover:bg-neutral-800 cursor-pointer font-medium"
            >
              Add Selected ({selectedIds.length})
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
