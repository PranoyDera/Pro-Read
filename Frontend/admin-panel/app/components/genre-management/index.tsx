"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Plus, RefreshCw, Search } from "lucide-react";
import { AddGenreModal } from "./add-genre-modal";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { toast } from "@/app/components/ui/toast";
import {
  AdminGenre,
  createGenre,
  deleteGenre,
  getAllGenres,
  updateGenre,
} from "@/app/service/genre-service";
import { GenreTable } from "./genre-table";

export default function GenreManagement() {
  const [genres, setGenres] = useState<AdminGenre[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGenre, setEditingGenre] = useState<AdminGenre | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [coverPic, setCoverPic] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchGenres = async () => {
    try {
      setIsLoading(true);
      const data = await getAllGenres();
      setGenres(data.genres || []);
    } catch (error: any) {
      toast.add({
        title: "Load Failed",
        description: error?.message || "Failed to load genres",
        type: "error",
        timeout: 4000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    getAllGenres()
      .then((data) => {
        if (isMounted) {
          setGenres(data.genres || []);
        }
      })
      .catch((error: any) => {
        if (isMounted) {
          toast.add({
            title: "Load Failed",
            description: error?.message || "Failed to load genres",
            type: "error",
            timeout: 4000,
          });
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const openCreateModal = () => {
    setEditingGenre(null);
    setName("");
    setDescription("");
    setCoverPic("");
    setIsActive(true);
    setIsModalOpen(true);
  };

  const openEditModal = (genre: AdminGenre) => {
    setEditingGenre(genre);
    setName(genre.name);
    setDescription(genre.description || "");
    setCoverPic(genre.cover_pic || "");
    setIsActive(genre.is_active);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.add({
        title: "Validation Error",
        description: "Genre name is required",
        type: "error",
        timeout: 3000,
      });
      return;
    }

    try {
      setIsSaving(true);
      if (editingGenre) {
        const res = await updateGenre(editingGenre.id, {
          name: name.trim(),
          description: description.trim() || null,
          coverPic: coverPic.trim() || null,
          isActive,
        });
        setGenres((prev) =>
          prev.map((g) => (g.id === editingGenre.id ? res.genre : g))
        );
        toast.add({
          title: "Genre Updated",
          description: `"${res.genre.name}" updated successfully.`,
          type: "success",
          timeout: 3000,
        });
      } else {
        const res = await createGenre({
          name: name.trim(),
          description: description.trim() || null,
          coverPic: coverPic.trim() || null,
          isActive,
        });
        setGenres((prev) => [...prev, res.genre]);
        toast.add({
          title: "Genre Created",
          description: `"${res.genre.name}" created successfully.`,
          type: "success",
          timeout: 3000,
        });
      }
      setIsModalOpen(false);
    } catch (error: any) {
      toast.add({
        title: "Save Failed",
        description: error?.message || "Failed to save genre",
        type: "error",
        timeout: 4000,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this genre?")) {
      return;
    }

    try {
      setDeletingId(id);
      await deleteGenre(id);
      setGenres((prev) => prev.filter((g) => g.id !== id));
      toast.add({
        title: "Genre Deleted",
        description: "Genre removed successfully.",
        type: "success",
        timeout: 3000,
      });
    } catch (error: any) {
      toast.add({
        title: "Delete Failed",
        description: error?.message || "Failed to delete genre",
        type: "error",
        timeout: 4000,
      });
    } finally {
      setDeletingId(null);
    }
  };

  const filteredGenres = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return genres.filter((genre) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && genre.is_active) ||
        (statusFilter === "inactive" && !genre.is_active);

      const matchesSearch =
        !q ||
        genre.name.toLowerCase().includes(q) ||
        genre.slug.toLowerCase().includes(q) ||
        (genre.description || "").toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [genres, searchQuery, statusFilter]);

  const totalItems = filteredGenres.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedGenres = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return filteredGenres.slice(start, start + pageSize);
  }, [filteredGenres, safeCurrentPage, pageSize]);

  return (
    <div className="w-full min-h-[calc(100vh-3.5rem)] bg-white p-6 font-sans text-neutral-900 space-y-6">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-neutral-300">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-neutral-950">
              Genre Management
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full border border-neutral-300 bg-neutral-100 text-neutral-900 font-mono font-semibold">
              {genres.length} total
            </span>
          </div>
          <p className="text-sm text-neutral-700 mt-1 font-normal">
            Create, organize, and manage story genres available across the platform.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void fetchGenres()}
            disabled={isLoading}
            className="border-neutral-400 bg-white text-neutral-900 hover:bg-neutral-100 hover:text-neutral-950 shadow-xs cursor-pointer font-medium"
          >
            <RefreshCw
              className={`mr-1.5 w-3.5 h-3.5 text-neutral-700 ${
                isLoading ? "animate-spin" : ""
              }`}
            />
            Refresh
          </Button>
          <Button
            size="sm"
            onClick={openCreateModal}
            className="bg-neutral-900 text-white hover:bg-neutral-800 cursor-pointer font-medium"
          >
            <Plus className="mr-1.5 w-3.5 h-3.5" />
            Add Genre
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search genres by name, slug, or description..."
            className="pl-9 border-neutral-300 bg-white text-neutral-900"
          />
        </div>

        <Select
          value={statusFilter}
          onValueChange={(val: "all" | "active" | "inactive") => setStatusFilter(val)}
        >
          <SelectTrigger className="h-9 min-w-[130px] w-full sm:w-auto rounded-[5px] border-neutral-350 bg-white px-3 text-xs text-neutral-900 font-medium shadow-2xs">
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent className="bg-white border border-neutral-300 shadow-md text-xs text-neutral-900">
            <SelectItem value="all">All Genres</SelectItem>
            <SelectItem value="active">Active Only</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Reusable Table */}
      <GenreTable
        genres={paginatedGenres}
        isLoading={isLoading}
        deletingId={deletingId}
        currentPage={safeCurrentPage}
        totalPages={totalPages}
        pageSize={pageSize}
        totalItems={totalItems}
        setCurrentPage={setCurrentPage}
        setPageSize={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        onEdit={openEditModal}
        onDelete={(id) => void handleDelete(id)}
      />

      {/* Create / Edit Modal */}
      <AddGenreModal
        isOpen={isModalOpen}
        editingGenre={editingGenre}
        name={name}
        description={description}
        coverPic={coverPic}
        isActive={isActive}
        isSaving={isSaving}
        onNameChange={setName}
        onDescriptionChange={setDescription}
        onCoverPicChange={setCoverPic}
        onIsActiveChange={setIsActive}
        onClose={() => setIsModalOpen(false)}
        onSubmit={(e) => void handleSave(e)}
      />
    </div>
  );
}
