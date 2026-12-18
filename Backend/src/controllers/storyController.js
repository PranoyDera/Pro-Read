import { uploadBufferToCloudinary } from "../config/cloudinary.js";
import {
  addStoryComment as addStoryCommentInDb,
  createDraftInDb,
  createStory as createStoryInDb,
  deleteDraftInDb,
  getAuthorDrafts as getAuthorDraftsFromDb,
  getAuthorDraftById as getAuthorDraftByIdFromDb,
  getAuthorPublishedStories as getAuthorPublishedStoriesFromDb,
  getDraftById as getDraftByIdFromDb,
  getFeaturedStory as getFeaturedStoryFromDb,
  getNewestStoriesFromDb,
  getPublishedStories as getPublishedStoriesFromDb,
  getStoryById as getStoryByIdFromDb,
  getStoryComments as getStoryCommentsFromDb,
  getTopStoriesFromDb,
  getAppSetting,
  setAppSetting,
  hardDeleteDraftInDb,
  recordStoryRead as recordStoryReadInDb,
  reportStory as reportStoryInDb,
  getStoryReports as getStoryReportsFromDb,
  setStoryBlockStatus as setStoryBlockStatusInDb,
  setStoryFeaturedStatus as setStoryFeaturedStatusInDb,
  softDeleteStory as softDeleteStoryInDb,
  toggleStoryLike as toggleStoryLikeInDb,
  updateDraftInDb,
  updateStory as updateStoryInDb
} from "../models/storyModel.js";
import {
  countStoriesInSeries,
  getSeriesByIdFromDb
} from "../models/seriesModel.js";
import { getPaginationParams, buildPaginationMetadata } from "../utils/pagination.js";

// Helper function to calculate read time from story description / text content
export const calculateReadTime = (content) => {
  if (!content) return "~1 min read";
  // Strip HTML tags if any (e.g. from rich text editor)
  const plainText = String(content).replace(/<[^>]*>/g, " ").trim();
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;
  // Standard reading speed average: 200-225 words per minute
  const minutes = Math.max(1, Math.ceil(wordCount / 200));
  return `~${minutes} min read`;
};

export const createStory = async (req, res) => {
  try {
    const authorId = req.user.userId;
    const { title, description, genre, status, seriesId } = req.body;

    const storyStatus = status === "published" ? "published" : "draft";

    let targetSeriesId = seriesId ? parseInt(seriesId, 10) : null;
    if (targetSeriesId) {
      const existingSeries = await getSeriesByIdFromDb(targetSeriesId);
      if (!existingSeries) {
        return res.status(404).json({ message: "Series not found" });
      }
      if (existingSeries.author_id !== authorId) {
        return res.status(403).json({ message: "You can only attach stories to your own series" });
      }
      const count = await countStoriesInSeries(targetSeriesId);
      if (count >= 10) {
        return res.status(400).json({ message: "A series can hold a maximum of 10 stories" });
      }
    }

    let coverPic = req.body.coverPic || null;
    if (req.file && req.file.buffer) {
      try {
        const cloudResult = await uploadBufferToCloudinary(req.file.buffer, "stories");
        coverPic = cloudResult.secure_url;
      } catch (cloudErr) {
        console.error("Cloudinary upload failed for story cover:", cloudErr);
      }
    }

    const calculatedTime = calculateReadTime(description);

    if (storyStatus === "published") {
      if (!title || !description) {
        return res
          .status(400)
          .json({ message: "Title and description are required to publish a story" });
      }

      const story = await createStoryInDb({
        authorId,
        title: String(title).trim(),
        description: String(description).trim(),
        coverPic,
        genre: genre ? String(genre).trim() : "General",
        readTime: calculatedTime,
        status: "published",
        seriesId: targetSeriesId
      });

      return res.status(201).json({
        message: "Story published successfully",
        story
      });
    }

    // Otherwise create draft in drafts table
    const draft = await createDraftInDb({
      authorId,
      title: title ? String(title).trim() : "Untitled Draft",
      description: description ? String(description).trim() : "",
      coverPic,
      genre: genre ? String(genre).trim() : "General",
      readTime: calculatedTime,
      seriesId: targetSeriesId
    });

    return res.status(201).json({
      message: "Draft saved successfully",
      draft,
      story: draft
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to create story/draft", error: error.message });
  }
};

export const createDraft = async (req, res) => {
  try {
    const authorId = req.user.userId;
    const { title, description, genre } = req.body;

    let coverPic = null;
    if (req.file && req.file.buffer) {
      try {
        const cloudResult = await uploadBufferToCloudinary(req.file.buffer, "stories");
        coverPic = cloudResult.secure_url;
      } catch (cloudErr) {
        console.error("Cloudinary upload failed for draft cover:", cloudErr);
      }
    } else if (req.body.coverPic) {
      coverPic = req.body.coverPic;
    }

    const calculatedTime = calculateReadTime(description);

    const draft = await createDraftInDb({
      authorId,
      title: title ? String(title).trim() : "Untitled Draft",
      description: description ? String(description).trim() : "",
      coverPic,
      genre: genre ? String(genre).trim() : "General",
      readTime: calculatedTime
    });

    return res.status(201).json({
      message: "Draft created successfully",
      draft
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to create draft", error: error.message });
  }
};

export const updateDraft = async (req, res) => {
  try {
    const { id } = req.params;
    const authorId = req.user.userId;
    const { title, description, genre, publish } = req.body;

    const existingDraft = await getAuthorDraftByIdFromDb(id, authorId);
    if (!existingDraft) {
      return res.status(404).json({ message: "Draft not found or unauthorized" });
    }

    let coverPic = existingDraft.cover_pic;
    if (req.file && req.file.buffer) {
      try {
        const cloudResult = await uploadBufferToCloudinary(req.file.buffer, "stories");
        coverPic = cloudResult.secure_url;
      } catch (cloudErr) {
        console.error("Cloudinary upload failed for draft update cover:", cloudErr);
      }
    } else if (req.body.coverPic !== undefined && req.body.coverPic !== "null") {
      coverPic = req.body.coverPic;
    }

    const currentTitle = title !== undefined ? String(title).trim() : existingDraft.title;
    const currentDescription = description !== undefined ? String(description).trim() : existingDraft.description;
    const currentGenre = genre !== undefined ? String(genre).trim() : existingDraft.genre;
    const calculatedTime = calculateReadTime(currentDescription);

    const currentSeriesId = req.body.seriesId !== undefined 
      ? (req.body.seriesId ? parseInt(req.body.seriesId, 10) : null)
      : existingDraft.series_id;

    // If publishing, create story in stories table and remove draft
    if (publish === true || publish === "true" || req.body.status === "published") {
      if (!currentTitle || !currentDescription) {
        return res.status(400).json({ message: "Title and description are required to publish a story" });
      }

      const publishedStory = await createStoryInDb({
        authorId,
        title: currentTitle,
        description: currentDescription,
        coverPic,
        genre: currentGenre,
        readTime: calculatedTime,
        status: "published",
        seriesId: currentSeriesId
      });

      // Remove from drafts table once published
      await hardDeleteDraftInDb(id, authorId);

      return res.status(200).json({
        message: "Draft published successfully",
        draft: publishedStory,
        story: publishedStory
      });
    }

    // Update draft in drafts table
    const updatedDraft = await updateDraftInDb(id, authorId, {
      title: currentTitle,
      description: currentDescription,
      coverPic,
      genre: currentGenre,
      readTime: calculatedTime,
      seriesId: currentSeriesId
    });

    return res.status(200).json({
      message: "Draft updated successfully",
      draft: updatedDraft
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to update draft", error: error.message });
  }
};

export const getSingleStory = async (req, res) => {
  try {
    const { id } = req.params;
    const story = await getStoryByIdFromDb(id);

    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }

    // If draft, only author can view
    if (story.status === "draft") {
      if (!req.user || req.user.userId !== story.author_id) {
        return res.status(403).json({ message: "Access denied to draft story" });
      }
    }

    // If blocked, non-author cannot view
    if (story.is_blocked) {
      if (!req.user || req.user.userId !== story.author_id) {
        return res.status(403).json({ message: "This story has been blocked" });
      }
    }

    // Record read count asynchronously for published stories
    if (story.status === "published") {
      const readerUserId = req.user?.userId || null;
      const ipAddress = req.ip || req.headers["x-forwarded-for"] || null;
      recordStoryReadInDb(id, readerUserId, ipAddress).catch(() => {});
    }

    return res.status(200).json({ story });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to fetch story", error: error.message });
  }
};

export const getNewestStories = async (_req, res) => {
  try {
    const stories = await getNewestStoriesFromDb(2);
    return res.status(200).json({ stories });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to fetch newest stories", error: error.message });
  }
};

export const toggleLikeStory = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const story = await getStoryByIdFromDb(id);
    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }

    const result = await toggleStoryLikeInDb(id, userId);

    return res.status(200).json({
      message: result.liked ? "Story liked" : "Story unliked",
      ...result
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to toggle like", error: error.message });
  }
};

export const addCommentToStory = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const { content } = req.body;

    if (!content || !String(content).trim()) {
      return res.status(400).json({ message: "Comment content is required" });
    }

    const story = await getStoryByIdFromDb(id);
    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }

    const comment = await addStoryCommentInDb(id, userId, String(content).trim());

    return res.status(201).json({
      message: "Comment added successfully",
      comment
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to add comment", error: error.message });
  }
};

export const getStoryCommentsController = async (req, res) => {
  try {
    const { id } = req.params;
    const { page, limit, offset, search } = getPaginationParams(req.query, 20);

    const result = await getStoryCommentsFromDb(id, { search, limit, offset });

    const comments = Array.isArray(result) ? result : result.comments;
    const total = Array.isArray(result) ? result.length : result.total;
    const pagination = buildPaginationMetadata({ total, page, limit, offset });

    return res.status(200).json({ comments, pagination });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to fetch comments", error: error.message });
  }
};

export const getPublishedStories = async (req, res) => {
  try {
    const { page, limit, offset, search } = getPaginationParams(req.query, 10);
    const genre = req.query.genre;

    const result = await getPublishedStoriesFromDb({ search, limit, offset, genre });

    const stories = Array.isArray(result) ? result : result.stories;
    const total = Array.isArray(result) ? result.length : result.total;
    const pagination = buildPaginationMetadata({ total, page, limit, offset });

    return res.status(200).json({ stories, pagination });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to fetch published stories", error: error.message });
  }
};

export const getMyDrafts = async (req, res) => {
  try {
    const authorId = req.user.userId;
    const { page, limit, offset, search } = getPaginationParams(req.query, 10);

    const result = await getAuthorDraftsFromDb(authorId, { search, limit, offset });

    const drafts = Array.isArray(result) ? result : result.drafts;
    const total = Array.isArray(result) ? result.length : result.total;
    const pagination = buildPaginationMetadata({ total, page, limit, offset });

    return res.status(200).json({ drafts, pagination });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to fetch drafts", error: error.message });
  }
};

export const getSingleDraft = async (req, res) => {
  try {
    const { authorId, id } = req.params;

    if (!authorId || !id) {
      return res.status(400).json({ message: "Both authorId and draft id parameters are required" });
    }

    const draft = await getAuthorDraftByIdFromDb(id, authorId);

    if (!draft) {
      return res.status(404).json({ message: "Draft not found or unauthorized access" });
    }

    return res.status(200).json({
      message: "Draft fetched successfully",
      draft
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to fetch draft", error: error.message });
  }
};

export const getMyPublishedStories = async (req, res) => {
  try {
    const authorId = req.user.userId;
    const { page, limit, offset, search } = getPaginationParams(req.query, 10);

    const result = await getAuthorPublishedStoriesFromDb(authorId, { search, limit, offset });

    const stories = Array.isArray(result) ? result : result.stories;
    const total = Array.isArray(result) ? result.length : result.total;
    const pagination = buildPaginationMetadata({ total, page, limit, offset });

    return res.status(200).json({
      message: "Published stories fetched successfully",
      count: stories.length,
      stories,
      pagination
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to fetch published stories", error: error.message });
  }
};

export const blockStory = async (req, res) => {
  try {
    const { id } = req.params;
    const { isBlocked } = req.body;

    const blockedStory = await setStoryBlockStatusInDb(id, isBlocked !== undefined ? Boolean(isBlocked) : true);

    if (!blockedStory) {
      return res.status(404).json({ message: "Story not found" });
    }

    return res.status(200).json({
      message: `Story ${blockedStory.is_blocked ? "blocked" : "unblocked"} successfully`,
      story: blockedStory
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to update block status", error: error.message });
  }
};

export const featureStory = async (req, res) => {
  try {
    const { id } = req.params;
    const { isFeatured } = req.body;

    const featuredFlag = isFeatured !== undefined ? Boolean(isFeatured) : true;

    const story = await setStoryFeaturedStatusInDb(id, featuredFlag);

    if (!story) {
      return res.status(404).json({ message: "Story not found" });
    }

    return res.status(200).json({
      message: `Story ${story.is_featured ? "marked as featured" : "unfeatured"} successfully`,
      story
    });
  } catch (error) {
    if (error.statusCode === 409) {
      return res.status(409).json({
        message: error.message,
        currentFeaturedStory: error.currentFeaturedStory
      });
    }

    if (error.statusCode === 404) {
      return res.status(404).json({ message: error.message });
    }

    return res
      .status(500)
      .json({ message: "Failed to update featured status", error: error.message });
  }
};

export const getFeaturedStory = async (req, res) => {
  try {
    const story = await getFeaturedStoryFromDb();
    return res.status(200).json({ story });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to fetch featured story", error: error.message });
  }
};

export const deleteStory = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const isAdmin = req.user.role === "admin";

    // Attempt to delete from stories table
    let deleted = await softDeleteStoryInDb(id, userId, isAdmin);

    // If not found in stories, attempt to delete from drafts table
    if (!deleted) {
      deleted = await deleteDraftInDb(id, userId);
    }

    if (!deleted) {
      return res.status(404).json({ message: "Story/Draft not found or unauthorized to delete" });
    }

    return res.status(200).json({ message: "Deleted successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to delete story/draft", error: error.message });
  }
};

export const reportStoryController = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason, details } = req.body;
    const userId = req.user?.userId || null;

    if (!reason || String(reason).trim() === "") {
      return res.status(400).json({ message: "Reason for reporting is required" });
    }

    const result = await reportStoryInDb(id, userId, reason, details);

    return res.status(201).json({
      message: "Story reported successfully",
      report: result.report,
      reportsCount: result.totalReports
    });
  } catch (error) {
    if (error.message === "Story not found") {
      return res.status(404).json({ message: "Story not found" });
    }
    return res
      .status(500)
      .json({ message: "Failed to report story", error: error.message });
  }
};

export const getStoryReportsController = async (req, res) => {
  try {
    const { id } = req.params;
    const reports = await getStoryReportsFromDb(id);

    return res.status(200).json({ reports });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to fetch story reports", error: error.message });
  }
};

/**
 * Get top stories read by most users in the configured duration (default: 4 stories in last 10 days).
 * Duration (days) and count (limit) can be overridden via query params ?days=X&limit=Y
 * or configured globally by admin.
 * 
 * GET /api/stories/top
 */
export const getTopStories = async (req, res) => {
  try {
    const { days, limit } = req.query;

    const result = await getTopStoriesFromDb({
      days: days !== undefined ? parseInt(days, 10) : null,
      limit: limit !== undefined ? parseInt(limit, 10) : null
    });

    return res.status(200).json({
      message: "Top stories retrieved successfully",
      days: result.days,
      limit: result.limit,
      count: result.stories.length,
      stories: result.stories
    });
  } catch (error) {
    console.error("Failed to fetch top stories:", error);
    return res.status(500).json({
      message: "Failed to fetch top stories",
      error: error.message
    });
  }
};

/**
 * Admin API: Update top stories duration (days) and default story count (limit).
 * 
 * PATCH /api/stories/top/config
 * Body: { days: 10, limit: 4 }
 */
export const updateTopStoriesDuration = async (req, res) => {
  try {
    const { days, limit } = req.body;

    if (days !== undefined) {
      const parsedDays = parseInt(days, 10);
      if (isNaN(parsedDays) || parsedDays <= 0) {
        return res.status(400).json({ message: "Days must be a positive number greater than 0" });
      }
      await setAppSetting("top_stories_days", parsedDays);
    }

    if (limit !== undefined) {
      const parsedLimit = parseInt(limit, 10);
      if (isNaN(parsedLimit) || parsedLimit <= 0) {
        return res.status(400).json({ message: "Limit must be a positive number greater than 0" });
      }
      await setAppSetting("top_stories_limit", parsedLimit);
    }

    const currentDays = await getAppSetting("top_stories_days", "10");
    const currentLimit = await getAppSetting("top_stories_limit", "4");

    return res.status(200).json({
      message: "Top stories settings updated successfully",
      config: {
        days: parseInt(currentDays, 10),
        limit: parseInt(currentLimit, 10)
      }
    });
  } catch (error) {
    console.error("Failed to update top stories config:", error);
    return res.status(500).json({
      message: "Failed to update top stories config",
      error: error.message
    });
  }
};

/**
 * Admin or Client API: Get current top stories settings (duration and limit).
 * 
 * GET /api/stories/top/config
 */
export const getTopStoriesSettings = async (req, res) => {
  try {
    const days = await getAppSetting("top_stories_days", "10");
    const limit = await getAppSetting("top_stories_limit", "4");

    return res.status(200).json({
      days: parseInt(days, 10),
      limit: parseInt(limit, 10)
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch top stories config",
      error: error.message
    });
  }
};


