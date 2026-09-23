"use client";

import React, { useMemo, useState, useEffect, useCallback } from "react";
import { Search, Trash2, RefreshCw, Plus, Sparkles, Save, Layers } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { CuratedTable } from "./curated-table";
import { AddSeriesModal } from "./add-series-modal";
import { SeriesViewModal } from "@/app/components/series-management/series-view-modal";
import {
  getCuratedCollection,
  setCuratedCollection,
} from "@/app/service/curated-collection-service";
import { AdminSeriesDetail } from "@/app/service/series-service";
import { toast } from "@/app/components/ui/toast";

export interface CuratedSeriesItem {
  id: number;
  displayOrder: number;
  title: string;
  author: {
    name: string;
    email: string;
    avatar?: string;
  };
  genre: string;
  coverPic: string | null;
  description: string | null;
  storiesCount: number;
  createdAt: string;
}

const mapDetailToCuratedItem = (
  s: AdminSeriesDetail,
  index: number
): CuratedSeriesItem => ({
  id: s.id,
  displayOrder: (s as any).display_order || index + 1,
  title: s.title,
  author: {
    name: s.author_name || "Unknown Author",
    email: s.author_email || "N/A",
    avatar: s.author_profile_pic || undefined,
  },
  genre: s.genre || "General",
  coverPic: s.cover_pic || null,
  description: s.description || null,
  storiesCount: Number(s.stories_count || (s.stories ? s.stories.length : 0)),
  createdAt: s.created_at ? new Date(s.created_at).toISOString().split("T")[0] : "N/A",
});

export default function CuratedCollectionComponent() {
  const [curatedList, setCuratedList] = useState<CuratedSeriesItem[]>([]);
  const [originalIds, setOriginalIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [viewingSeriesId, setViewingSeriesId] = useState<number | null>(null);

  // Search and Filter states
  const [searchInput, setSearchInput] = useState("");
  const [genreFilter, setGenreFilter] = useState("all");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedSeries, setSelectedSeries] = useState<number[]>([]);

  // Check if there are unsaved changes to order or list
  const hasUnsavedChanges = useMemo(() => {
    const currentIds = curatedList.map((c) => c.id);
    if (currentIds.length !== originalIds.length) return true;
    return currentIds.some((id, idx) => id !== originalIds[idx]);
  }, [curatedList, originalIds]);

  // Load Curated Collection
  const fetchCuratedCollection = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getCuratedCollection();
      const mapped = (res.series || []).map(mapDetailToCuratedItem);
      setCuratedList(mapped);
      setOriginalIds(mapped.map((m) => m.id));
    } catch (error: any) {
      toast.add({
        title: "Failed to load curated collection",
        description: error.message || "Could not retrieve curated series.",
        type: "error",
        timeout: 4000,
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCuratedCollection();
  }, [fetchCuratedCollection]);

  // Save changes to backend
  const handleSaveCollection = async (idsToSave?: number[]) => {
    setIsSaving(true);
    const targetIds = idsToSave || curatedList.map((c) => c.id);
    try {
      const res = await setCuratedCollection(targetIds);
      const mapped = (res.series || []).map(mapDetailToCuratedItem);
      setCuratedList(mapped);
      setOriginalIds(mapped.map((m) => m.id));
      toast.add({
        title: "Curated Collection Updated",
        description: "Curated series have been updated successfully.",
        type: "success",
        timeout: 3000,
      });
    } catch (error: any) {
      toast.add({
        title: "Failed to update curated collection",
        description: error.message || "Could not save curated series changes.",
        type: "error",
        timeout: 4000,
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Add series handler
  const handleAddSeries = async (newIds: number[]) => {
    const currentIds = curatedList.map((c) => c.id);
    const combinedIds = [...currentIds, ...newIds.filter((id) => !currentIds.includes(id))];
    await handleSaveCollection(combinedIds);
  };

  // Remove single series
  const handleRemoveSeries = async (id: number) => {
    const updated = curatedList.filter((s) => s.id !== id);
    setCuratedList(updated);
    setSelectedSeries((prev) => prev.filter((item) => item !== id));
    await handleSaveCollection(updated.map((s) => s.id));
  };

  // Move up in order
  const handleMoveUp = (id: number) => {
    const idx = curatedList.findIndex((s) => s.id === id);
    if (idx <= 0) return;
    const copy = [...curatedList];
    const temp = copy[idx - 1];
    copy[idx - 1] = copy[idx];
    copy[idx] = temp;
    // update displayOrder
    copy.forEach((item, i) => {
      item.displayOrder = i + 1;
    });
    setCuratedList(copy);
  };

  // Move down in order
  const handleMoveDown = (id: number) => {
    const idx = curatedList.findIndex((s) => s.id === id);
    if (idx === -1 || idx >= curatedList.length - 1) return;
    const copy = [...curatedList];
    const temp = copy[idx + 1];
    copy[idx + 1] = copy[idx];
    copy[idx] = temp;
    // update displayOrder
    copy.forEach((item, i) => {
      item.displayOrder = i + 1;
    });
    setCuratedList(copy);
  };

  // Genres for filter
  const genres = useMemo(() => {
    const set = new Set<string>();
    curatedList.forEach((s) => {
      if (s.genre) set.add(s.genre);
    });
    return Array.from(set);
  }, [curatedList]);

  // Filtered series
  const filteredList = useMemo(() => {
    return curatedList.filter((item) => {
      const matchesSearch =
        !searchInput.trim() ||
        item.title.toLowerCase().includes(searchInput.toLowerCase().trim()) ||
        item.author.name.toLowerCase().includes(searchInput.toLowerCase().trim()) ||
        item.author.email.toLowerCase().includes(searchInput.toLowerCase().trim());

      const matchesGenre = genreFilter === "all" || item.genre === genreFilter;

      return matchesSearch && matchesGenre;
    });
  }, [curatedList, searchInput, genreFilter]);

  // Pagination calculation
  const totalItems = filteredList.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredList.slice(start, start + pageSize);
  }, [filteredList, currentPage, pageSize]);

  // Selection handlers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedSeries(paginatedList.map((s) => s.id));
    } else {
      setSelectedSeries([]);
    }
  };

  const handleSelectRow = (id: number) => {
    setSelectedSeries((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Bulk remove selected
  const handleBulkRemove = async () => {
    if (
      !confirm(
        `Remove ${selectedSeries.length} selected series from the curated collection?`
      )
    ) {
      return;
    }
    const updated = curatedList.filter((s) => !selectedSeries.includes(s.id));
    setCuratedList(updated);
    setSelectedSeries([]);
    await handleSaveCollection(updated.map((s) => s.id));
  };

  return (
    <div className="w-full min-h-[calc(100vh-3.5rem)] bg-white p-6 font-sans text-neutral-900">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-neutral-300">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-neutral-950">
              Curated Collections
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full border border-neutral-300 bg-neutral-100 text-neutral-900 font-mono font-semibold">
              {curatedList.length} curated
            </span>
            {hasUnsavedChanges && (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-medium border border-amber-300">
                Unsaved order changes
              </span>
            )}
          </div>
          <p className="text-sm text-neutral-700 mt-1 font-normal">
            Handpick and order series to showcase as featured thematic collections on the user home and explore feeds.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2">
          {hasUnsavedChanges && (
            <Button
              size="sm"
              disabled={isSaving}
              onClick={() => handleSaveCollection()}
              className="bg-emerald-700 text-white hover:bg-emerald-800 shadow-xs cursor-pointer font-medium"
            >
              <Save className="w-3.5 h-3.5" />
              {isSaving ? "Saving..." : "Save Order"}
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchInput("");
              setGenreFilter("all");
              setCurrentPage(1);
              fetchCuratedCollection();
            }}
            disabled={isLoading}
            className="border-neutral-400 bg-white text-neutral-900 hover:bg-neutral-100 hover:text-neutral-950 shadow-xs cursor-pointer font-medium"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-neutral-700 ${isLoading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>

          {selectedSeries.length > 0 && (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleBulkRemove}
              className="bg-red-600 text-white hover:bg-red-700 shadow-xs cursor-pointer font-medium"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove Selected ({selectedSeries.length})
            </Button>
          )}

          <Button
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
            className="bg-neutral-950 text-white hover:bg-neutral-800 shadow-xs cursor-pointer font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Series
          </Button>
        </div>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 py-4">
        {/* Search */}
        <div className="w-full sm:w-80 relative">
          <Search className="w-4 h-4 text-neutral-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            placeholder="Search curated series, authors..."
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setCurrentPage(1);
            }}
            className="pl-9 bg-white border-neutral-350 text-neutral-950 placeholder:text-neutral-500 shadow-2xs focus-visible:ring-2 focus-visible:ring-neutral-400/25 focus-visible:border-neutral-400"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          <Select
            value={genreFilter}
            onValueChange={(val) => {
              if (val !== null) {
                setGenreFilter(val);
                setCurrentPage(1);
              }
            }}
          >
            <SelectTrigger className="h-9 min-w-[130px] rounded-[5px] border-neutral-350 bg-white px-3 text-xs text-neutral-900 font-medium shadow-2xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white border border-neutral-300 shadow-md text-xs text-neutral-900">
              <SelectItem value="all">All Genres</SelectItem>
              {genres.map((g) => (
                <SelectItem key={g} value={g}>
                  {g}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Curated Series Table Component */}
      <CuratedTable
        paginatedSeries={paginatedList}
        selectedSeries={selectedSeries}
        totalItems={totalItems}
        currentPage={currentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        isLoading={isLoading}
        handleSelectAll={handleSelectAll}
        handleSelectRow={handleSelectRow}
        handleRemoveSeries={handleRemoveSeries}
        handleMoveUp={handleMoveUp}
        handleMoveDown={handleMoveDown}
        onViewSeries={(id) => setViewingSeriesId(id)}
        setPageSize={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        setCurrentPage={setCurrentPage}
      />

      {/* Add Series Selection Modal */}
      <AddSeriesModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        currentCuratedIds={curatedList.map((c) => c.id)}
        onAddSeries={handleAddSeries}
      />

      {/* View Series Details Modal */}
      <SeriesViewModal
        seriesId={viewingSeriesId}
        isOpen={viewingSeriesId !== null}
        onClose={() => setViewingSeriesId(null)}
      />
    </div>
  );
}
