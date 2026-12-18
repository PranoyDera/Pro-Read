"use client";

import React from "react";
import { Upload, X } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { AdminGenre } from "@/app/service/genre-service";

interface AddGenreModalProps {
  isOpen: boolean;
  editingGenre: AdminGenre | null;
  name: string;
  description: string;
  coverPic: string;
  isActive: boolean;
  isSaving: boolean;
  onNameChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onCoverPicChange: (value: string) => void;
  onIsActiveChange: (value: boolean) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function AddGenreModal({
  isOpen,
  editingGenre,
  name,
  description,
  coverPic,
  isActive,
  isSaving,
  onNameChange,
  onDescriptionChange,
  onCoverPicChange,
  onIsActiveChange,
  onClose,
  onSubmit,
}: AddGenreModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-lg border border-neutral-300 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <h2 className="text-lg font-semibold text-neutral-950">
            {editingGenre ? "Edit Genre" : "Add Genre"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
              Name *
            </label>
            <Input
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder="e.g. Science Fiction"
              className="border-neutral-300 bg-white text-neutral-900"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
              Cover Picture
            </label>
            <div className="space-y-2.5">
              {coverPic ? (
                <div className="group relative h-40 w-full overflow-hidden rounded-[5px] border border-neutral-300 bg-neutral-100">
                  <img
                    src={coverPic}
                    alt="Genre cover preview"
                    className="h-full w-full object-cover"
                  />
                  <label className="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="flex items-center gap-1.5 rounded-md bg-white/90 px-3 py-1.5 text-xs font-medium text-neutral-900 shadow-sm">
                      <Upload className="h-3.5 w-3.5" />
                      Change Image
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          if (typeof reader.result === "string") {
                            onCoverPicChange(reader.result);
                          }
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => onCoverPicChange("")}
                    aria-label="Remove cover picture"
                    className="absolute right-2 top-2 z-10 rounded-full bg-black/70 p-1 text-white hover:bg-black cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <label className="flex h-40 cursor-pointer items-center justify-center gap-2 rounded-[5px] border border-dashed border-neutral-300 bg-neutral-50 px-3 py-2.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100">
                  <Upload className="h-4 w-4 text-neutral-500" />
                  <span>Upload Cover Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === "string") {
                          onCoverPicChange(reader.result);
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-neutral-700">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              placeholder="Optional short description..."
              rows={3}
              className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-neutral-500"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-neutral-800 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => onIsActiveChange(e.target.checked)}
              className="h-4 w-4 rounded border-neutral-300"
            />
            Active
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-neutral-300 bg-white text-neutral-800"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              className="bg-neutral-900 text-white hover:bg-neutral-800 cursor-pointer"
            >
              {isSaving ? "Saving..." : editingGenre ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
