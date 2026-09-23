"use client";

import React, { useMemo } from "react";
import {
  Eye,
  Trash2,
  Layers,
  ArrowUp,
  ArrowDown,
  BookOpen,
  Library,
} from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { ReusableTable, ColumnDef } from "@/app/components/ui/reusable-table";
import { CuratedSeriesItem } from "./index";

export interface CuratedTableProps {
  paginatedSeries: CuratedSeriesItem[];
  selectedSeries: number[];
  totalItems: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  isLoading?: boolean;
  handleSelectAll: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSelectRow: (id: number) => void;
  handleRemoveSeries: (id: number) => void;
  handleMoveUp: (id: number) => void;
  handleMoveDown: (id: number) => void;
  onViewSeries: (id: number) => void;
  setPageSize: (size: number) => void;
  setCurrentPage: React.Dispatch<React.SetStateAction<number>>;
}

export function CuratedTable({
  paginatedSeries,
  selectedSeries,
  totalItems,
  currentPage,
  totalPages,
  pageSize,
  isLoading = false,
  handleSelectAll,
  handleSelectRow,
  handleRemoveSeries,
  handleMoveUp,
  handleMoveDown,
  onViewSeries,
  setPageSize,
  setCurrentPage,
}: CuratedTableProps) {
  const columns = useMemo<ColumnDef<CuratedSeriesItem>[]>(
    () => [
      {
        id: "order",
        header: "#",
        headerClassName: "w-12 text-neutral-800 font-semibold text-center",
        cellClassName: "w-12 text-center",
        cell: (item, index) => {
          const globalOrder = (currentPage - 1) * pageSize + index + 1;
          return (
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-neutral-100 border border-neutral-300 text-xs font-mono font-bold text-neutral-800">
              {item.displayOrder || globalOrder}
            </span>
          );
        },
      },
      {
        id: "series",
        header: "Curated Series",
        headerClassName: "text-neutral-800 font-semibold",
        cellClassName: "max-w-xs",
        cell: (series) => (
          <div className="flex items-center gap-3">
            {series.coverPic ? (
              <div className="w-10 h-12 rounded overflow-hidden border border-neutral-200 bg-neutral-100 shrink-0">
                <img
                  src={series.coverPic}
                  alt={series.title}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-10 h-12 rounded border border-neutral-300 bg-neutral-100 flex items-center justify-center shrink-0 text-neutral-400">
                <Library className="w-5 h-5 text-neutral-500" />
              </div>
            )}
            <div className="truncate">
              <div className="font-semibold text-neutral-950 truncate max-w-[220px]">
                {series.title}
              </div>
              <div className="flex items-center gap-2 text-xs text-neutral-500 mt-0.5">
                <span className="font-mono text-neutral-500">ID #{series.id}</span>
                <span>•</span>
                <span>{series.createdAt}</span>
              </div>
            </div>
          </div>
        ),
      },
      {
        id: "author",
        header: "Author",
        headerClassName: "text-neutral-800 font-semibold",
        cell: (series) => (
          <div className="flex items-center gap-2">
            {series.author.avatar ? (
              <img
                src={series.author.avatar}
                alt={series.author.name}
                className="w-7 h-7 rounded-full object-cover border border-neutral-200"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-neutral-100 border border-neutral-300 flex items-center justify-center text-neutral-700 text-xs font-semibold">
                {series.author.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <div className="text-sm font-semibold text-neutral-900">
                {series.author.name}
              </div>
              <div className="text-xs text-neutral-600 truncate max-w-[170px]">
                {series.author.email}
              </div>
            </div>
          </div>
        ),
      },
      {
        id: "genre",
        header: "Genre",
        headerClassName: "text-neutral-800 font-semibold",
        cell: (series) => (
          <span className="inline-block rounded border border-neutral-300 bg-neutral-100 px-2.5 py-1 text-xs text-neutral-800 font-medium">
            {series.genre}
          </span>
        ),
      },
      {
        id: "storiesCount",
        header: "Included Stories",
        headerClassName: "text-neutral-800 font-semibold text-center",
        cellClassName: "text-center",
        cell: (series) => (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 bg-neutral-50 border border-neutral-200 px-2.5 py-1 rounded-full">
            <BookOpen className="w-3.5 h-3.5 text-neutral-500" />
            {series.storiesCount} {series.storiesCount === 1 ? "story" : "stories"}
          </span>
        ),
      },
      {
        id: "orderActions",
        header: "Reorder",
        headerClassName: "text-neutral-800 font-semibold text-center",
        cellClassName: "text-center",
        cell: (series) => (
          <div className="flex items-center justify-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleMoveUp(series.id)}
              className="h-7 w-7 p-0 border-neutral-300 text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950"
              title="Move Up"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleMoveDown(series.id)}
              className="h-7 w-7 p-0 border-neutral-300 text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950"
              title="Move Down"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </Button>
          </div>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        headerClassName: "text-neutral-800 font-semibold text-right pr-4",
        cellClassName: "text-right pr-4",
        cell: (series) => (
          <div className="flex items-center justify-end gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onViewSeries(series.id)}
              className="border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100 hover:text-neutral-950 shadow-2xs font-medium cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-neutral-700" />
              View
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => handleRemoveSeries(series.id)}
              className="bg-red-600 text-white hover:bg-red-700 shadow-2xs font-medium cursor-pointer"
              title="Remove from curated collection"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Remove
            </Button>
          </div>
        ),
      },
    ],
    [currentPage, pageSize, handleMoveUp, handleMoveDown, onViewSeries, handleRemoveSeries]
  );

  return (
    <ReusableTable<CuratedSeriesItem>
      columns={columns}
      data={paginatedSeries}
      rowKey={(item) => item.id}
      selectedRowKeys={selectedSeries}
      onSelectRow={handleSelectRow}
      onSelectAll={handleSelectAll}
      isAllSelected={
        paginatedSeries.length > 0 &&
        paginatedSeries.every((s) => selectedSeries.includes(s.id))
      }
      emptyMessage="No series in curated collection"
      emptySubMessage="Click 'Add Series' to select and showcase series on the user home and explore pages."
      emptyIcon={<Layers className="w-8 h-8 text-neutral-400" />}
      isLoading={isLoading}
      pagination={{
        currentPage,
        totalPages,
        pageSize,
        totalItems,
        pageSizeOptions: [5, 10, 20],
        onPageChange: setCurrentPage,
        onPageSizeChange: setPageSize,
      }}
    />
  );
}
