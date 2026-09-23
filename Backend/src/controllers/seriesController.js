import { uploadBufferToCloudinary } from "../config/cloudinary.js";
import {
  addStoryToSeriesInDb,
  addDraftToSeriesInDb,
  countStoriesInSeries,
  createSeriesInDb,
  deleteSeriesInDb,
  getAllSeriesFromDb,
  getSeriesByIdFromDb,
  getStorySeriesMembership,
  removeStoryFromSeriesInDb,
  removeDraftFromSeriesInDb,
  updateSeriesInDb
} from "../models/seriesModel.js";
import {
  getStoryById as getStoryByIdFromDb,
  getDraftById as getDraftByIdFromDb
} from "../models/storyModel.js";

// 1. Create a new series
export const createSeries = async (req, res) => {
  try {
    const authorId = req.user.userId;
    const { title, description, genre } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Series title is required" });
    }

    let coverPic = req.body.coverPic || null;
    if (req.file && req.file.buffer) {
      try {
        const cloudResult = await uploadBufferToCloudinary(req.file.buffer, "series");
        coverPic = cloudResult.secure_url;
      } catch (cloudErr) {
        console.error("Cloudinary upload failed for series cover:", cloudErr);
      }
    }

    const series = await createSeriesInDb({
      authorId,
      title: title.trim(),
      description: description ? description.trim() : null,
      coverPic,
      genre: genre || "General"
    });

    return res.status(201).json({
      message: "Series created successfully",
      series
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to create series",
      error: error.message
    });
  }
};

import { buildPaginationMetadata, getPaginationParams } from "../utils/pagination.js";

// 2. Get all series (public, admin or filtered by author)
export const getAllSeries = async (req, res) => {
  try {
    const { page, limit, offset, search } = getPaginationParams(req.query, 10);
    const { authorId, genre } = req.query;

    const result = await getAllSeriesFromDb({
      authorId: authorId ? parseInt(authorId, 10) : null,
      limit,
      offset,
      search,
      genre
    });

    const series = Array.isArray(result) ? result : result.series;
    const total = Array.isArray(result) ? result.length : result.total;
    const pagination = buildPaginationMetadata({ total, page, limit, offset });

    return res.status(200).json({
      series,
      pagination,
      page,
      limit
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch series",
      error: error.message
    });
  }
};

// 3. Get my series (logged in author)
export const getMySeries = async (req, res) => {
  try {
    const authorId = req.user.userId;
    const { page, limit, offset, search } = getPaginationParams(req.query, 10);

    const result = await getAllSeriesFromDb({
      authorId,
      limit,
      offset,
      search
    });

    const series = Array.isArray(result) ? result : result.series;
    const total = Array.isArray(result) ? result.length : result.total;
    const pagination = buildPaginationMetadata({ total, page, limit, offset });

    return res.status(200).json({
      series,
      pagination,
      page,
      limit
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch your series",
      error: error.message
    });
  }
};

// 4. Get single series by ID with stories
export const getSingleSeries = async (req, res) => {
  try {
    const { id } = req.params;
    const requesterId = req.user?.userId || null;
    const series = await getSeriesByIdFromDb(id, requesterId);

    if (!series) {
      return res.status(404).json({ message: "Series not found" });
    }

    return res.status(200).json({ series });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch series",
      error: error.message
    });
  }
};

// 5. Update series
export const updateSeries = async (req, res) => {
  try {
    const { id } = req.params;
    const authorId = req.user.userId;
    const { title, description, genre } = req.body;

    const existingSeries = await getSeriesByIdFromDb(id);
    if (!existingSeries) {
      return res.status(404).json({ message: "Series not found" });
    }

    if (existingSeries.author_id !== authorId) {
      return res.status(403).json({ message: "You are not authorized to update this series" });
    }

    let coverPic = req.body.coverPic !== undefined ? req.body.coverPic : existingSeries.cover_pic;
    if (req.file && req.file.buffer) {
      try {
        const cloudResult = await uploadBufferToCloudinary(req.file.buffer, "series");
        coverPic = cloudResult.secure_url;
      } catch (cloudErr) {
        console.error("Cloudinary upload failed for series cover:", cloudErr);
      }
    }

    const updatedSeries = await updateSeriesInDb(id, authorId, {
      title: title ? title.trim() : existingSeries.title,
      description: description !== undefined ? description : existingSeries.description,
      coverPic,
      genre: genre || existingSeries.genre
    });

    return res.status(200).json({
      message: "Series updated successfully",
      series: updatedSeries
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update series",
      error: error.message
    });
  }
};

// 6. Delete series
export const deleteSeries = async (req, res) => {
  try {
    const { id } = req.params;
    const authorId = req.user.userId;
    const isAdmin = req.user.role === "admin";

    const existingSeries = await getSeriesByIdFromDb(id);
    if (!existingSeries) {
      return res.status(404).json({ message: "Series not found" });
    }

    if (!isAdmin && existingSeries.author_id !== authorId) {
      return res.status(403).json({ message: "You are not authorized to delete this series" });
    }

    await deleteSeriesInDb(id, authorId, isAdmin);

    return res.status(200).json({ message: "Series deleted successfully" });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete series",
      error: error.message
    });
  }
};

// 7. Add story or draft to series (Max 10 stories limit)
export const addStoryToSeries = async (req, res) => {
  try {
    const { id } = req.params; // seriesId
    const { storyId, isDraft } = req.body;
    const authorId = req.user.userId;

    if (!storyId) {
      return res.status(400).json({ message: "storyId is required" });
    }

    // Check series existence and ownership
    const series = await getSeriesByIdFromDb(id, authorId);
    if (!series) {
      return res.status(404).json({ message: "Series not found" });
    }

    if (series.author_id !== authorId) {
      return res.status(403).json({ message: "You are not authorized to modify this series" });
    }

    // If explicitly marked as draft or lookup checks draft first
    if (isDraft) {
      const draft = await getDraftByIdFromDb(storyId);
      if (!draft || draft.is_deleted) {
        return res.status(404).json({ message: "Draft not found" });
      }
      if (draft.author_id !== authorId) {
        return res.status(403).json({ message: "You can only add your own drafts to your series" });
      }
      const updatedDraft = await addDraftToSeriesInDb(id, storyId);
      return res.status(200).json({
        message: "Draft mapped to series successfully",
        story: updatedDraft,
        isDraft: true
      });
    }

    // Check story existence in published stories
    const story = await getStoryByIdFromDb(storyId);
    if (story && !story.is_deleted) {
      if (story.author_id !== authorId) {
        return res.status(403).json({ message: "You can only add your own stories to your series" });
      }
      const updatedStory = await addStoryToSeriesInDb(id, storyId);
      return res.status(200).json({
        message: "Story mapped to series successfully",
        story: updatedStory,
        isDraft: false
      });
    }

    // Fallback: check if it's a draft
    const draft = await getDraftByIdFromDb(storyId);
    if (draft && !draft.is_deleted) {
      if (draft.author_id !== authorId) {
        return res.status(403).json({ message: "You can only add your own drafts to your series" });
      }
      const updatedDraft = await addDraftToSeriesInDb(id, storyId);
      return res.status(200).json({
        message: "Draft mapped to series successfully",
        story: updatedDraft,
        isDraft: true
      });
    }

    return res.status(404).json({ message: "Story or draft not found" });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ message: error.message });
    }
    return res.status(500).json({
      message: "Failed to add story to series",
      error: error.message
    });
  }
};

// 8. Remove story or draft from series
export const removeStoryFromSeries = async (req, res) => {
  try {
    const { id, storyId } = req.params;
    const authorId = req.user.userId;

    const series = await getSeriesByIdFromDb(id, authorId);
    if (!series) {
      return res.status(404).json({ message: "Series not found" });
    }

    if (series.author_id !== authorId) {
      return res.status(403).json({ message: "You are not authorized to modify this series" });
    }

    // Check published stories first
    const story = await getStoryByIdFromDb(storyId);
    if (story && story.series_id === parseInt(id, 10)) {
      await removeStoryFromSeriesInDb(storyId);
      return res.status(200).json({ message: "Story removed from series successfully" });
    }

    // Check drafts
    const draft = await getDraftByIdFromDb(storyId);
    if (draft && draft.series_id === parseInt(id, 10)) {
      await removeDraftFromSeriesInDb(storyId);
      return res.status(200).json({ message: "Draft removed from series successfully" });
    }

    return res.status(404).json({ message: "Story or draft does not belong to this series" });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to remove story from series",
      error: error.message
    });
  }
};

// 9. Get series that a particular story belongs to
export const getStorySeries = async (req, res) => {
  try {
    const { storyId } = req.params;
    const seriesList = await getStorySeriesMembership(storyId);
    return res.status(200).json({ series: seriesList });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch series for this story",
      error: error.message
    });
  }
};
