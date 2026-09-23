import {
  setCuratedSeriesInDb,
  getCuratedCollectionFromDb
} from "../models/curatedCollectionModel.js";

/**
 * Admin API: Set series in curated collection
 * POST /api/curated-collection
 * Body: { seriesIds: [1, 2, 3] }
 */
export const setCuratedCollection = async (req, res) => {
  try {
    const { seriesIds } = req.body;

    if (!Array.isArray(seriesIds)) {
      return res.status(400).json({
        message: "seriesIds must be an array of series IDs"
      });
    }

    // Clean and validate IDs
    const parsedIds = seriesIds
      .map((id) => parseInt(id, 10))
      .filter((id) => !isNaN(id) && id > 0);

    const savedIds = await setCuratedSeriesInDb(parsedIds);

    // Fetch full updated collection details to return immediately
    const seriesDetails = await getCuratedCollectionFromDb();

    return res.status(200).json({
      message: "Curated collection updated successfully",
      seriesIds: savedIds,
      count: seriesDetails.length,
      series: seriesDetails
    });
  } catch (error) {
    console.error("Error setting curated collection:", error);
    return res.status(500).json({
      message: "Failed to update curated collection",
      error: error.message
    });
  }
};

/**
 * Public/User API: Get curated collection with full details of each series
 * GET /api/curated-collection
 * Response: { count: number, series: [ { id, title, description, cover_pic, genre, author_name, stories_count, stories: [...] } ] }
 */
export const getCuratedCollection = async (req, res) => {
  try {
    const seriesList = await getCuratedCollectionFromDb();

    return res.status(200).json({
      message: "Curated collection retrieved successfully",
      count: seriesList.length,
      series: seriesList
    });
  } catch (error) {
    console.error("Error retrieving curated collection:", error);
    return res.status(500).json({
      message: "Failed to retrieve curated collection",
      error: error.message
    });
  }
};
