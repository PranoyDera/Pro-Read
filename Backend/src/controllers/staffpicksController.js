import {
  getStaffPicksFromDb,
  setStaffPicksInDb,
  addStaffPickToDb,
  removeStaffPickFromDb,
  getStaffPicksConfigFromDb,
  updateStaffPicksConfigInDb,
} from "../models/staffPicksModel.js";

/**
 * Public & Admin API: Get Staff Picks
 * GET /api/staff-picks
 * Query param: ?limit=number (optional, defaults to database configured limit)
 */
export const getStaffPicks = async (req, res) => {
  try {
    const config = await getStaffPicksConfigFromDb();
    const limit = req.query.limit ? parseInt(req.query.limit, 10) : config.story_limit;

    const picks = await getStaffPicksFromDb(limit);

    return res.status(200).json({
      message: "Staff picks retrieved successfully",
      config: {
        limit: config.story_limit,
        updated_at: config.updated_at,
      },
      count: picks.length,
      staffPicks: picks,
    });
  } catch (error) {
    console.error("Error fetching staff picks:", error);
    return res.status(500).json({
      message: "Failed to fetch staff picks",
      error: error.message,
    });
  }
};

/**
 * Admin API: Get Staff Picks Configuration
 * GET /api/staff-picks/config
 */
export const getStaffPicksConfig = async (req, res) => {
  try {
    const config = await getStaffPicksConfigFromDb();
    const allPicks = await getStaffPicksFromDb();

    return res.status(200).json({
      message: "Staff picks configuration retrieved",
      limit: config.story_limit,
      totalPicked: allPicks.length,
      stories: allPicks,
    });
  } catch (error) {
    console.error("Error fetching staff picks config:", error);
    return res.status(500).json({
      message: "Failed to fetch staff picks configuration",
      error: error.message,
    });
  }
};

/**
 * Admin API: Save / Replace Full Staff Picks Configuration and Story List
 * POST /api/staff-picks
 * Body: {
 *   limit?: number,
 *   storyIds?: number[],
 *   items?: Array<{ story_id: number, badge?: string, summary?: string, editor?: string }>
 * }
 */
export const setStaffPicks = async (req, res) => {
  try {
    const { limit, storyIds, items } = req.body;

    // 1. Update limit if provided
    let updatedConfig = null;
    if (limit !== undefined) {
      const parsedLimit = parseInt(limit, 10);
      if (isNaN(parsedLimit) || parsedLimit <= 0) {
        return res.status(400).json({ message: "limit must be a positive integer" });
      }
      updatedConfig = await updateStaffPicksConfigInDb(parsedLimit);
    } else {
      updatedConfig = await getStaffPicksConfigFromDb();
    }

    // 2. Update stories list if items or storyIds provided
    let listToSave = null;
    if (Array.isArray(items)) {
      listToSave = items;
    } else if (Array.isArray(storyIds)) {
      listToSave = storyIds.map((id) => ({ story_id: id }));
    }

    let savedPicks = [];
    if (listToSave !== null) {
      savedPicks = await setStaffPicksInDb(listToSave);
    } else {
      savedPicks = await getStaffPicksFromDb();
    }

    return res.status(200).json({
      message: "Staff picks updated successfully",
      config: {
        limit: updatedConfig.story_limit,
        updated_at: updatedConfig.updated_at,
      },
      count: savedPicks.length,
      staffPicks: savedPicks,
    });
  } catch (error) {
    console.error("Error updating staff picks:", error);
    return res.status(500).json({
      message: "Failed to update staff picks",
      error: error.message,
    });
  }
};

/**
 * Admin API: Add single story to staff picks
 * POST /api/staff-picks/story
 * Body: { story_id: number, badge?: string, summary?: string, editor?: string }
 */
export const addStaffPick = async (req, res) => {
  try {
    const { story_id, storyId, badge, summary, editor } = req.body;
    const targetId = story_id || storyId;

    if (!targetId) {
      return res.status(400).json({ message: "story_id is required" });
    }

    const added = await addStaffPickToDb({
      story_id: targetId,
      badge,
      summary,
      editor,
    });

    const updatedList = await getStaffPicksFromDb();

    return res.status(201).json({
      message: "Story added to staff picks successfully",
      item: added,
      staffPicks: updatedList,
    });
  } catch (error) {
    console.error("Error adding staff pick:", error);
    return res.status(400).json({
      message: "Failed to add story to staff picks",
      error: error.message,
    });
  }
};

/**
 * Admin API: Remove story from staff picks
 * DELETE /api/staff-picks/:storyId
 */
export const removeStaffPick = async (req, res) => {
  try {
    const { storyId } = req.params;
    const removed = await removeStaffPickFromDb(storyId);

    if (!removed) {
      return res.status(404).json({ message: "Staff pick story not found" });
    }

    const updatedList = await getStaffPicksFromDb();

    return res.status(200).json({
      message: "Story removed from staff picks successfully",
      removed,
      staffPicks: updatedList,
    });
  } catch (error) {
    console.error("Error removing staff pick:", error);
    return res.status(500).json({
      message: "Failed to remove story from staff picks",
      error: error.message,
    });
  }
};
