'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/router';
import {
  X,
  BookCopy,
  Layers,
  Calendar,
  Eye,
  Heart,
  Clock,
  BookOpen,
  Loader2,
  AlertCircle,
  ExternalLink,
  MessageSquare,
  Plus,
  Trash2,
  CheckCircle2,
  Search,
  BookMarked,
  FileText,
  PenTool
} from 'lucide-react';
import {
  getSingleSeries,
  addStoryToSeries,
  removeStoryFromSeries,
  SeriesItem
} from '@/app/Service/SeriesService';
import { getMyPublishedStories, getMyDrafts, StoryItem } from '@/app/Service/StoryService';
import { me, AuthUser } from '@/app/Service/AuthService';

interface SeriesStoriesModalProps {
  seriesId: number | string | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectStory?: (storyId: string | number) => void;
  onSeriesUpdated?: () => void;
}

export const SeriesStoriesModal: React.FC<SeriesStoriesModalProps> = ({
  seriesId,
  isOpen,
  onClose,
  onSelectStory,
  onSeriesUpdated
}) => {
  const router = useRouter();
  const [seriesData, setSeriesData] = useState<SeriesItem | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);
  const [actionErrorMessage, setActionErrorMessage] = useState<string | null>(null);
  const [coverError, setCoverError] = useState(false);

  // Add Story Selector state
  const [isAddingStory, setIsAddingStory] = useState(false);
  const [addStoryTab, setAddStoryTab] = useState<'published' | 'drafts'>('published');
  const [myPublishedStories, setMyPublishedStories] = useState<StoryItem[]>([]);
  const [myDrafts, setMyDrafts] = useState<StoryItem[]>([]);
  const [isLoadingMyItems, setIsLoadingMyItems] = useState(false);
  const [selectedStoryId, setSelectedStoryId] = useState<string | number>('');
  const [storySearchTerm, setStorySearchTerm] = useState('');
  const [isSubmittingAdd, setIsSubmittingAdd] = useState(false);

  // Removing story state
  const [removingStoryId, setRemovingStoryId] = useState<number | string | null>(null);

  // Fetch current user to determine if they own this series
  useEffect(() => {
    if (!isOpen) return;
    me()
      .then((res) => {
        if (res && res.user) {
          setCurrentUser(res.user);
        }
      })
      .catch(() => {
        setCurrentUser(null);
      });
  }, [isOpen]);

  // Fetch Series Details
  const fetchSeriesDetails = async () => {
    if (!seriesId) return;
    try {
      setIsLoading(true);
      setErrorMessage(null);
      setCoverError(false);

      const res = await getSingleSeries(seriesId);
      if (res && res.series) {
        setSeriesData(res.series);
      } else {
        setErrorMessage('Could not load series data.');
      }
    } catch (err: any) {
      console.error('Error fetching series details:', err);
      setErrorMessage(
        err?.response?.data?.message || err?.message || 'Failed to load series details.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen || !seriesId) {
      setSeriesData(null);
      setErrorMessage(null);
      setCoverError(false);
      setIsAddingStory(false);
      setSelectedStoryId('');
      setActionSuccessMessage(null);
      setActionErrorMessage(null);
      return;
    }

    fetchSeriesDetails();
  }, [isOpen, seriesId]);

  // Fetch author's published stories and drafts when opening the "Add Story" selector
  const handleOpenAddStory = async () => {
    setIsAddingStory(true);
    setActionSuccessMessage(null);
    setActionErrorMessage(null);

    try {
      setIsLoadingMyItems(true);
      const [pubRes, draftsRes] = await Promise.allSettled([
        getMyPublishedStories(),
        getMyDrafts()
      ]);

      if (pubRes.status === 'fulfilled' && pubRes.value?.stories) {
        setMyPublishedStories(pubRes.value.stories);
      }
      if (draftsRes.status === 'fulfilled' && draftsRes.value?.drafts) {
        setMyDrafts(draftsRes.value.drafts);
      }
    } catch (err) {
      console.warn('Failed to load published stories or drafts for series assignment:', err);
    } finally {
      setIsLoadingMyItems(false);
    }
  };

  // Submit adding story or draft to this series
  const handleAddStoryToSeries = async () => {
    if (!seriesId || !selectedStoryId) return;

    try {
      setIsSubmittingAdd(true);
      setActionErrorMessage(null);
      setActionSuccessMessage(null);

      const isDraft = addStoryTab === 'drafts';
      const res = await addStoryToSeries(seriesId, selectedStoryId, isDraft);
      setActionSuccessMessage(res.message || (isDraft ? 'Draft added to series!' : 'Story added to series successfully!'));
      setSelectedStoryId('');
      setIsAddingStory(false);

      // Refresh series details to reflect newly mapped story/draft
      await fetchSeriesDetails();
      if (onSeriesUpdated) onSeriesUpdated();
    } catch (err: any) {
      console.error('Failed to add story/draft to series:', err);
      setActionErrorMessage(
        err?.response?.data?.message || err?.message || 'Failed to add story or draft to series.'
      );
    } finally {
      setIsSubmittingAdd(false);
    }
  };

  // Submit removing story or draft from this series
  const handleRemoveStory = async (storyId: string | number, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid navigating to story reader/editor
    if (!seriesId) return;

    const confirmed = window.confirm(
      'Are you sure you want to remove this story/draft from the series collection? The story itself will NOT be deleted.'
    );
    if (!confirmed) return;

    try {
      setRemovingStoryId(storyId);
      setActionErrorMessage(null);
      setActionSuccessMessage(null);

      const res = await removeStoryFromSeries(seriesId, storyId);
      setActionSuccessMessage(res.message || 'Story/draft removed from series.');

      // Refresh series list
      await fetchSeriesDetails();
      if (onSeriesUpdated) onSeriesUpdated();
    } catch (err: any) {
      console.error('Failed to remove story/draft from series:', err);
      setActionErrorMessage(
        err?.response?.data?.message || err?.message || 'Failed to remove from series.'
      );
    } finally {
      setRemovingStoryId(null);
    }
  };

  if (!isOpen) return null;

  const stories: any[] = seriesData?.stories || [];
  const storiesCount = stories.length;
  const isAuthorOwner = Boolean(
    currentUser && seriesData && Number(currentUser.id) === Number(seriesData.author_id)
  );

  const formattedDate = seriesData?.created_at
    ? new Date(seriesData.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : 'Recent';

  // Build a set of story/draft IDs that are already present in this series
  const existingStoryIdSet = new Set(
    stories.map((s) => `${s.is_draft || s.status === 'draft' ? 'draft' : 'story'}_${s.id}`)
  );

  // Filter available published stories
  const availablePublishedStories = myPublishedStories.filter((s) => {
    const isNotInThisSeries = !existingStoryIdSet.has(`story_${s.id}`);
    const matchesSearch =
      storySearchTerm.trim() === '' ||
      s.title.toLowerCase().includes(storySearchTerm.toLowerCase()) ||
      (s.genre && s.genre.toLowerCase().includes(storySearchTerm.toLowerCase()));
    return isNotInThisSeries && matchesSearch;
  });

  // Filter available drafts
  const availableDrafts = myDrafts.filter((d) => {
    const isNotInThisSeries = !existingStoryIdSet.has(`draft_${d.id}`);
    const matchesSearch =
      storySearchTerm.trim() === '' ||
      d.title.toLowerCase().includes(storySearchTerm.toLowerCase()) ||
      (d.genre && d.genre.toLowerCase().includes(storySearchTerm.toLowerCase()));
    return isNotInThisSeries && matchesSearch;
  });

  const activeCandidateList = addStoryTab === 'published' ? availablePublishedStories : availableDrafts;

  const handleStoryClick = (story: any) => {
    if (story.is_draft || story.status === 'draft') {
      // Drafts open in the author update draft page
      router.push(`/updateDraft/${story.id}`);
    } else if (onSelectStory) {
      onSelectStory(story.id);
    } else {
      router.push(`/readStory/${story.id}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-gradient-to-b from-slate-900 via-[#0a0f1d] to-[#070b14] border border-cyan-500/20 w-full max-w-5xl rounded-2xl shadow-2xl shadow-cyan-950/40 overflow-hidden relative max-h-[92vh] flex flex-col">
        
        {/* Subtle Ambient Glow */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-40 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between shrink-0 bg-slate-900/60 backdrop-blur-sm z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <BookCopy className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold tracking-widest text-cyan-400 uppercase">
                  Series Viewer
                </span>
                {seriesData?.genre && (
                  <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 uppercase">
                    {seriesData.genre}
                  </span>
                )}
                {isAuthorOwner && (
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
                    Author Workspace
                  </span>
                )}
              </div>
              <h2 className="text-base sm:text-lg font-bold text-white truncate max-w-md sm:max-w-xl">
                {seriesData?.title || (isLoading ? 'Loading Series...' : 'Series Details')}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Notifications */}
        {actionSuccessMessage && (
          <div className="px-6 py-2.5 bg-emerald-500/10 border-b border-emerald-500/20 flex items-center justify-between text-xs text-emerald-400">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{actionSuccessMessage}</span>
            </div>
            <button
              onClick={() => setActionSuccessMessage(null)}
              className="text-emerald-400/70 hover:text-emerald-300"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {actionErrorMessage && (
          <div className="px-6 py-2.5 bg-rose-500/10 border-b border-rose-500/20 flex items-center justify-between text-xs text-rose-400">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{actionErrorMessage}</span>
            </div>
            <button
              onClick={() => setActionErrorMessage(null)}
              className="text-rose-400/70 hover:text-rose-300"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-24 space-y-3">
              <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
              <p className="text-xs sm:text-sm text-slate-400 font-medium">
                Fetching series and story episodes...
              </p>
            </div>
          ) : errorMessage ? (
            <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
              <div className="w-14 h-14 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-3">
                <AlertCircle className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-white mb-1">Failed to Load Series</h3>
              <p className="text-xs text-rose-300/80 max-w-sm">{errorMessage}</p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 px-4 py-2 rounded-lg bg-slate-800 text-xs font-semibold text-slate-300 hover:text-white"
              >
                Close
              </button>
            </div>
          ) : (
            <>
              {/* Series Overview Banner */}
              {seriesData && (
                <div className="relative rounded-xl border border-white/10 bg-slate-900/40 p-4 sm:p-5 flex flex-col sm:flex-row gap-5 items-start">
                  {/* Cover */}
                  <div className="w-28 sm:w-36 h-36 sm:h-44 rounded-lg overflow-hidden shrink-0 relative bg-slate-800 border border-white/10 flex items-center justify-center">
                    {seriesData.cover_pic && !coverError ? (
                      <Image
                        src={seriesData.cover_pic}
                        alt={seriesData.title}
                        fill
                        sizes="(max-width: 640px) 112px, 144px"
                        className="object-cover"
                        onError={() => setCoverError(true)}
                        unoptimized
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center p-3 text-cyan-400/40 text-center">
                        <BookCopy className="w-8 h-8 mb-1 stroke-1" />
                        <span className="text-[9px] uppercase font-bold text-slate-500">No Cover</span>
                      </div>
                    )}
                  </div>

                  {/* Synopsis & Meta */}
                  <div className="flex-1 flex flex-col justify-between h-full space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-xl font-bold text-white tracking-tight">
                          {seriesData.title}
                        </h3>
                        <span className="text-xs text-cyan-400 font-semibold px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/20">
                          {storiesCount} / 10 Stories
                        </span>
                      </div>

                      {seriesData.author_name && (
                        <p className="text-xs text-slate-400">
                          By <span className="text-slate-200 font-medium">{seriesData.author_name}</span>
                        </p>
                      )}

                      <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed pt-1 line-clamp-3">
                        {seriesData.description || 'No detailed series synopsis provided.'}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 text-[11px] text-slate-400 pt-2 border-t border-white/5">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                        Created {formattedDate}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Stories Heading & Add Story Button Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                    Stories in this Series ({storiesCount})
                  </h4>
                </div>

                {isAuthorOwner && (
                  <button
                    type="button"
                    disabled={storiesCount >= 10}
                    onClick={() => {
                      if (isAddingStory) {
                        setIsAddingStory(false);
                      } else {
                        handleOpenAddStory();
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      storiesCount >= 10
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                        : isAddingStory
                        ? 'bg-slate-800 text-slate-300 hover:text-white border border-slate-700'
                        : 'bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border border-cyan-500/40 shadow-sm cursor-pointer'
                    }`}
                  >
                    {isAddingStory ? (
                      <>
                        <X className="w-3.5 h-3.5" />
                        <span>Cancel</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>{storiesCount >= 10 ? 'Series Full (10/10)' : 'Add Story / Draft to Series'}</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* INLINE SECTION: ADD STORY / DRAFT TO SERIES */}
              {isAddingStory && (
                <div className="p-4 sm:p-5 rounded-xl border border-cyan-500/30 bg-cyan-950/20 space-y-4 animate-in fade-in duration-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h5 className="text-sm font-bold text-white flex items-center gap-1.5">
                        <BookMarked className="w-4 h-4 text-cyan-400" />
                        Select Story or Draft to Add
                      </h5>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Choose published stories or unfinished drafts to organize into this series. Drafts remain private to you.
                      </p>
                    </div>

                    {/* Tabs: Published Stories vs Drafts */}
                    <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-1 gap-1 shrink-0 self-start sm:self-auto">
                      <button
                        type="button"
                        onClick={() => {
                          setAddStoryTab('published');
                          setSelectedStoryId('');
                        }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                          addStoryTab === 'published'
                            ? 'bg-cyan-500 text-slate-950 shadow-sm'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Published ({availablePublishedStories.length})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddStoryTab('drafts');
                          setSelectedStoryId('');
                        }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                          addStoryTab === 'drafts'
                            ? 'bg-purple-500 text-white shadow-sm'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Drafts ({availableDrafts.length})</span>
                      </button>
                    </div>
                  </div>

                  {isLoadingMyItems ? (
                    <div className="flex items-center justify-center py-6 gap-2 text-xs text-slate-400">
                      <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                      <span>Loading your stories & drafts...</span>
                    </div>
                  ) : activeCandidateList.length === 0 ? (
                    <div className="text-xs text-slate-400 py-4 text-center bg-slate-900/60 rounded-lg border border-white/5">
                      {addStoryTab === 'published'
                        ? 'No published stories available to add (or all are already in this series).'
                        : 'No drafts available to add (or all drafts are already in this series).'}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {/* Search Bar for stories/drafts */}
                      <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={storySearchTerm}
                          onChange={(e) => setStorySearchTerm(e.target.value)}
                          placeholder={`Search ${addStoryTab === 'published' ? 'published stories' : 'drafts'} by title or genre...`}
                          className="w-full pl-9 pr-3 py-1.5 bg-slate-900/90 border border-slate-700/80 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                        />
                      </div>

                      {/* Selection list */}
                      <div className="max-h-48 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                        {activeCandidateList.map((item) => {
                          const isSelected = String(selectedStoryId) === String(item.id);
                          return (
                            <div
                              key={item.id}
                              onClick={() => setSelectedStoryId(item.id)}
                              className={`p-2.5 rounded-lg border transition-all flex items-center justify-between cursor-pointer ${
                                isSelected
                                  ? addStoryTab === 'drafts'
                                    ? 'bg-purple-500/20 border-purple-400 text-white'
                                    : 'bg-cyan-500/20 border-cyan-400 text-white'
                                  : 'bg-slate-900/70 border-white/5 hover:border-cyan-500/30 text-slate-300'
                              }`}
                            >
                              <div className="flex items-center gap-3 overflow-hidden">
                                <div className="w-9 h-9 rounded bg-slate-800 shrink-0 relative overflow-hidden border border-white/10">
                                  {item.cover_pic ? (
                                    <Image
                                      src={item.cover_pic}
                                      alt={item.title}
                                      fill
                                      sizes="36px"
                                      className="object-cover"
                                      unoptimized
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-slate-600">
                                      {addStoryTab === 'drafts' ? (
                                        <FileText className="w-4 h-4 text-purple-400" />
                                      ) : (
                                        <BookOpen className="w-4 h-4" />
                                      )}
                                    </div>
                                  )}
                                </div>
                                <div className="overflow-hidden">
                                  <div className="flex items-center gap-2">
                                    <p className="text-xs font-bold truncate">{item.title || 'Untitled'}</p>
                                    {addStoryTab === 'drafts' && (
                                      <span className="text-[9px] px-1.5 py-0.2 rounded font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30 shrink-0">
                                        Draft
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                                    <span>{item.genre || 'General'}</span>
                                    <span>•</span>
                                    <span>{item.read_time || '~3 min read'}</span>
                                    {item.series_id && (
                                      <span className="text-amber-400/90 font-medium">
                                        (Reassigning from series #{item.series_id})
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="shrink-0 pl-2">
                                <div
                                  className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                    isSelected
                                      ? addStoryTab === 'drafts'
                                        ? 'border-purple-400 bg-purple-400 text-slate-950'
                                        : 'border-cyan-400 bg-cyan-400 text-slate-950'
                                      : 'border-slate-600'
                                  }`}
                                >
                                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Submit Action */}
                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setIsAddingStory(false);
                            setSelectedStoryId('');
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={!selectedStoryId || isSubmittingAdd}
                          onClick={handleAddStoryToSeries}
                          className={`px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                            selectedStoryId && !isSubmittingAdd
                              ? addStoryTab === 'drafts'
                                ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-md shadow-purple-600/20 cursor-pointer'
                                : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20 cursor-pointer'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          {isSubmittingAdd ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Adding...</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>Confirm Add {addStoryTab === 'drafts' ? 'Draft' : 'Story'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Stories Grid */}
              {storiesCount === 0 ? (
                <div className="py-14 px-4 text-center rounded-xl bg-slate-900/30 border border-dashed border-slate-800 flex flex-col items-center justify-center">
                  <div className="w-12 h-12 rounded-xl bg-slate-800/80 border border-slate-700/60 text-slate-500 flex items-center justify-center mb-3">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <h5 className="text-sm font-bold text-slate-300">No Stories Associated Yet</h5>
                  <p className="text-xs text-slate-500 max-w-sm mt-1">
                    {isAuthorOwner
                      ? 'Click "Add Story / Draft to Series" above to organize your existing stories or unfinished drafts into this series collection.'
                      : 'This series currently does not have any published stories assigned to it.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {stories.map((story, index) => {
                    const isDraft = Boolean(story.is_draft || story.status === 'draft');
                    const cleanDesc = (story.description || '').replace(/<[^>]*>/g, ' ').trim();
                    const isRemoving = removingStoryId === story.id;

                    return (
                      <div
                        key={`${isDraft ? 'draft' : 'story'}_${story.id || index}`}
                        onClick={() => handleStoryClick(story)}
                        className={`group relative rounded-xl border transition-all p-4 flex flex-col justify-between shadow-md cursor-pointer hover:-translate-y-0.5 ${
                          isDraft
                            ? 'bg-[#120f22] border-purple-500/30 hover:border-purple-400/60 hover:bg-[#18132e]'
                            : 'bg-[#0c1322] border-white/10 hover:border-cyan-500/40 hover:bg-[#0f182c]'
                        }`}
                      >
                        <div>
                          {/* Story Thumbnail & Genre Banner */}
                          <div className="relative w-full h-32 rounded-lg overflow-hidden bg-slate-900 mb-3 border border-white/5">
                            {story.cover_pic ? (
                              <Image
                                src={story.cover_pic}
                                alt={story.title || 'Story cover'}
                                fill
                                sizes="(max-width: 768px) 100vw, 300px"
                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                unoptimized
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-cyan-950/40 to-slate-900 text-cyan-400/40">
                                {isDraft ? (
                                  <FileText className="w-8 h-8 stroke-1 text-purple-400/50" />
                                ) : (
                                  <BookOpen className="w-8 h-8 stroke-1" />
                                )}
                              </div>
                            )}

                            {/* Episode / Index badge */}
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/75 text-cyan-300 border border-white/10 backdrop-blur-sm">
                              Part {index + 1}
                            </span>

                            {/* Draft Badge or Genre Badge */}
                            <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
                              {isDraft && (
                                <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-purple-600 text-white shadow">
                                  Draft (Private)
                                </span>
                              )}
                              {story.genre && (
                                <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-cyan-600/90 text-white shadow">
                                  {story.genre}
                                </span>
                              )}
                            </div>

                            {/* Author Remove Story Button */}
                            {isAuthorOwner && (
                              <button
                                type="button"
                                disabled={isRemoving}
                                title="Remove from series"
                                onClick={(e) => handleRemoveStory(story.id, e)}
                                className="absolute top-2 right-2 p-1.5 rounded-lg bg-rose-500/80 hover:bg-rose-500 text-white backdrop-blur-sm transition-all shadow-md cursor-pointer group/btn"
                              >
                                {isRemoving ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="w-3.5 h-3.5 group-hover/btn:scale-110 transition-transform" />
                                )}
                              </button>
                            )}
                          </div>

                          {/* Title & Excerpt */}
                          <div className="flex items-center gap-2">
                            <h5 className={`text-sm font-bold truncate transition-colors ${
                              isDraft
                                ? 'text-purple-200 group-hover:text-purple-100'
                                : 'text-white group-hover:text-cyan-300'
                            }`}>
                              {story.title || (isDraft ? 'Untitled Draft' : 'Untitled Chapter')}
                            </h5>
                          </div>
                          <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                            {cleanDesc || (isDraft ? 'Draft in progress...' : 'No synopsis available for this story.')}
                          </p>
                        </div>

                        {/* Story Card Footer Stats */}
                        <div className="pt-3 mt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
                          {isDraft ? (
                            <div className="flex items-center gap-2 text-purple-300/80 font-medium">
                              <PenTool className="w-3 h-3" />
                              <span>Author only draft</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-3">
                              <span className="flex items-center gap-1">
                                <Heart className="w-3 h-3 text-rose-400" />
                                {Number(story.likes_count) || 0}
                              </span>
                              <span className="flex items-center gap-1">
                                <Eye className="w-3 h-3 text-cyan-400" />
                                {Number(story.reads_count) || 0}
                              </span>
                              {story.comments_count !== undefined && (
                                <span className="flex items-center gap-1">
                                  <MessageSquare className="w-3 h-3 text-emerald-400" />
                                  {Number(story.comments_count) || 0}
                                </span>
                              )}
                            </div>
                          )}

                          <div className={`flex items-center gap-1 font-medium group-hover:translate-x-0.5 transition-transform text-[11px] ${
                            isDraft ? 'text-purple-300' : 'text-cyan-400'
                          }`}>
                            <span>{isDraft ? 'Edit Draft' : 'Read'}</span>
                            <ExternalLink className="w-3 h-3" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-800/80 bg-slate-900/40 flex items-center justify-between shrink-0">
          <span className="text-xs text-slate-500">
            {isAuthorOwner
              ? 'Series can contain up to 10 stories or drafts. Draft chapters remain hidden from normal readers.'
              : 'Clicking any story will open the reader view.'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SeriesStoriesModal;
