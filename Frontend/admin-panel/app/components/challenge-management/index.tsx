"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Star,
  Trophy,
  Users,
  Search,
  Loader2,
  X,
} from "lucide-react";
import {
  createChallenge,
  deleteChallenge,
  getAllChallenges,
  updateChallenge,
  type AdminChallenge,
  type ChallengePayload,
} from "@/app/service/challenge-service";

const CATEGORIES = [
  "Writing Sprint",
  "Reading Marathon",
  "Craft Prompt",
  "Active Challenge",
];

const EMPTY_FORM: ChallengePayload = {
  title: "",
  category: "Writing Sprint",
  description: "",
  progressTotal: null,
  progressUnit: "Days",
  rewardPoints: 100,
  rewardBadge: "",
  endsAt: "",
  isFeatured: false,
  isActive: true,
};

export default function ChallengeManagement() {
  const [challenges, setChallenges] = useState<AdminChallenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingChallenge, setEditingChallenge] =
    useState<AdminChallenge | null>(null);
  const [form, setForm] = useState<ChallengePayload>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchChallenges = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllChallenges(true);
      setChallenges(data.challenges || []);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to load challenges";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchChallenges();
  }, [fetchChallenges]);

  const filteredChallenges = useMemo(() => {
    return challenges.filter((c) => {
      const matchesCategory =
        categoryFilter === "all" || c.category === categoryFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        (c.description || "").toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [challenges, search, categoryFilter]);

  const stats = useMemo(() => {
    return {
      total: challenges.length,
      active: challenges.filter((c) => c.is_active).length,
      featured: challenges.filter((c) => c.is_featured).length,
      participants: challenges.reduce((acc, c) => acc + (c.joined_count || 0), 0),
    };
  }, [challenges]);

  const openCreateModal = () => {
    setEditingChallenge(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (challenge: AdminChallenge) => {
    setEditingChallenge(challenge);
    setForm({
      title: challenge.title,
      category: challenge.category,
      description: challenge.description || "",
      progressTotal: challenge.progress_total,
      progressUnit: challenge.progress_unit || "",
      rewardPoints: challenge.reward_points || 0,
      rewardBadge: challenge.reward_badge || "",
      endsAt: challenge.ends_at
        ? new Date(challenge.ends_at).toISOString().slice(0, 10)
        : "",
      isFeatured: challenge.is_featured,
      isActive: challenge.is_active,
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError("Title is required.");
      return;
    }

    try {
      setSaving(true);
      setFormError(null);

      const payload: ChallengePayload = {
        ...form,
        title: form.title.trim(),
        category: form.category.trim(),
        description: form.description?.trim() || null,
        progressTotal:
          form.progressTotal !== null &&
          form.progressTotal !== undefined &&
          String(form.progressTotal) !== ""
            ? Number(form.progressTotal)
            : null,
        progressUnit: form.progressUnit?.trim() || null,
        rewardPoints: Number(form.rewardPoints) || 0,
        rewardBadge: form.rewardBadge?.trim() || null,
        endsAt: form.endsAt || null,
      };

      if (editingChallenge) {
        await updateChallenge(editingChallenge.id, payload);
      } else {
        await createChallenge(payload);
      }

      setIsModalOpen(false);
      await fetchChallenges();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to save challenge";
      setFormError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      setDeletingId(id);
      await deleteChallenge(id);
      setChallenges((prev) => prev.filter((c) => c.id !== id));
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to delete challenge";
      setError(msg);
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleActive = async (challenge: AdminChallenge) => {
    try {
      await updateChallenge(challenge.id, { isActive: !challenge.is_active });
      setChallenges((prev) =>
        prev.map((c) =>
          c.id === challenge.id ? { ...c, is_active: !c.is_active } : c
        )
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to update challenge status";
      setError(msg);
    }
  };

  const renderTableContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center py-16 text-muted-foreground gap-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading challenges...</span>
        </div>
      );
    }

    if (filteredChallenges.length === 0) {
      return (
        <div className="text-center py-16 text-muted-foreground text-sm">
          No challenges found. Click &quot;New Challenge&quot; to create one.
        </div>
      );
    }

    return (
      <table className="w-full text-sm text-left">
        <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
          <tr>
            <th className="px-4 py-3">Challenge</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Goal</th>
            <th className="px-4 py-3">Reward</th>
            <th className="px-4 py-3">Joined</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {filteredChallenges.map((item) => (
            <tr key={item.id} className="hover:bg-muted/20 transition">
              <td className="px-4 py-3 max-w-xs">
                <div className="flex items-center gap-2">
                  {item.is_featured && (
                    <Star className="h-4 w-4 text-amber-500 fill-amber-500 shrink-0" />
                  )}
                  <span className="font-medium truncate">{item.title}</span>
                </div>
                {item.description && (
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {item.description}
                  </p>
                )}
              </td>
              <td className="px-4 py-3">
                <span className="rounded-full border px-2.5 py-0.5 text-xs font-medium">
                  {item.category}
                </span>
              </td>
              <td className="px-4 py-3 text-xs text-muted-foreground">
                {item.progress_total
                  ? `${item.progress_total} ${item.progress_unit || ""}`
                  : "—"}
              </td>
              <td className="px-4 py-3 text-xs">
                <div className="font-medium">+{item.reward_points} pts</div>
                {item.reward_badge && (
                  <div className="text-muted-foreground">
                    {item.reward_badge}
                  </div>
                )}
              </td>
              <td className="px-4 py-3 text-xs">{item.joined_count}</td>
              <td className="px-4 py-3">
                <button
                  type="button"
                  onClick={() => handleToggleActive(item)}
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium cursor-pointer border ${
                    item.is_active
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600"
                      : "border-slate-500/30 bg-slate-500/10 text-slate-500"
                  }`}
                >
                  {item.is_active ? "Active" : "Inactive"}
                </button>
              </td>
              <td className="px-4 py-3 text-right">
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground cursor-pointer"
                    title="Edit"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === item.id}
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 rounded-md hover:bg-red-500/10 text-muted-foreground hover:text-red-600 cursor-pointer disabled:opacity-50"
                    title="Delete"
                  >
                    {deletingId === item.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Trophy className="h-6 w-6 text-indigo-500" />
            Challenge Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create, edit, and manage seasonal challenges and writing quests for
            users.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-sm font-medium transition cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          New Challenge
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total Challenges</p>
          <p className="text-2xl font-bold mt-1">{stats.total}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs text-muted-foreground">Active</p>
          <p className="text-2xl font-bold mt-1 text-emerald-600">
            {stats.active}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs text-muted-foreground">Featured</p>
          <p className="text-2xl font-bold mt-1 text-amber-600">
            {stats.featured}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-xs text-muted-foreground">Total Participants</p>
          <p className="text-2xl font-bold mt-1 flex items-center gap-1.5">
            <Users className="h-5 w-5 text-indigo-500" />
            {stats.participants}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search challenges..."
            className="w-full rounded-lg border bg-background pl-9 pr-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30"
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl border bg-card overflow-x-auto">
        {renderTableContent()}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-2xl border bg-card shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h2 className="text-lg font-semibold">
                {editingChallenge ? "Edit Challenge" : "Create New Challenge"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-md p-1 hover:bg-muted cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600">
                  {formError}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-medium">Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Midnight Soliloquy: 500 Words"
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, category: e.target.value }))
                    }
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium">Reward Points</label>
                  <input
                    type="number"
                    min={0}
                    value={form.rewardPoints ?? 0}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        rewardPoints: Number(e.target.value),
                      }))
                    }
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">Description</label>
                <textarea
                  rows={3}
                  value={form.description || ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Describe the challenge instructions..."
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium">Goal Total</label>
                  <input
                    type="number"
                    min={1}
                    value={form.progressTotal ?? ""}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        progressTotal: e.target.value
                          ? Number(e.target.value)
                          : null,
                      }))
                    }
                    placeholder="e.g. 7"
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium">Goal Unit</label>
                  <input
                    type="text"
                    value={form.progressUnit || ""}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        progressUnit: e.target.value,
                      }))
                    }
                    placeholder="Days / Essays"
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium">End Date</label>
                  <input
                    type="date"
                    value={form.endsAt || ""}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, endsAt: e.target.value }))
                    }
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">
                  Reward Badge (optional)
                </label>
                <input
                  type="text"
                  value={form.rewardBadge || ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      rewardBadge: e.target.value,
                    }))
                  }
                  placeholder="Autumnal Quill Badge"
                  className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.isFeatured)}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        isFeatured: e.target.checked,
                      }))
                    }
                  />
                  Featured Challenge
                </label>

                <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.isActive)}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        isActive: e.target.checked,
                      }))
                    }
                  />
                  Active
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-sm font-medium cursor-pointer disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingChallenge ? "Save Changes" : "Create Challenge"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
