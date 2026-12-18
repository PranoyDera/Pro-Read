import {
  createGenreInDb,
  deleteGenreFromDb,
  getAllGenresFromDb,
  getGenreByIdFromDb,
  getTopGenresFromDb,
  updateGenreInDb,
} from "../models/genreModel.js";

const toSlug = (text) =>
  String(text)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const getGenres = async (_req, res) => {
  try {
    const genres = await getAllGenresFromDb();
    return res.status(200).json({ genres });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch genres",
      error: error.message,
    });
  }
};

export const getTopGenres = async (_req, res) => {
  try {
    const genres = await getTopGenresFromDb(3);
    return res.status(200).json({ genres });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch top genres",
      error: error.message,
    });
  }
};

export const getGenreById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return res.status(400).json({ message: "Valid genre id is required" });
    }

    const genre = await getGenreByIdFromDb(id);
    if (!genre) {
      return res.status(404).json({ message: "Genre not found" });
    }

    return res.status(200).json({ genre });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch genre",
      error: error.message,
    });
  }
};

export const createGenre = async (req, res) => {
  try {
    const { name, description = null, coverPic = null, isActive = true } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: "Genre name is required" });
    }

    const trimmedName = String(name).trim();
    const slug = toSlug(trimmedName);

    const genre = await createGenreInDb({
      name: trimmedName,
      slug,
      description: description ? String(description).trim() : null,
      coverPic: coverPic ? String(coverPic).trim() : null,
      isActive: Boolean(isActive),
    });

    return res.status(201).json({
      message: "Genre created successfully",
      genre,
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ message: "Genre already exists" });
    }
    return res.status(500).json({
      message: "Failed to create genre",
      error: error.message,
    });
  }
};

export const updateGenre = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return res.status(400).json({ message: "Valid genre id is required" });
    }

    const { name, description, coverPic, isActive } = req.body;
    const trimmedName = name !== undefined ? String(name).trim() : undefined;
    if (trimmedName !== undefined && !trimmedName) {
      return res.status(400).json({ message: "Genre name cannot be empty" });
    }

    const genre = await updateGenreInDb(id, {
      name: trimmedName,
      slug: trimmedName ? toSlug(trimmedName) : undefined,
      description:
        description !== undefined
          ? description
            ? String(description).trim()
            : null
          : undefined,
      coverPic:
        coverPic !== undefined
          ? coverPic
            ? String(coverPic).trim()
            : null
          : undefined,
      isActive: isActive !== undefined ? Boolean(isActive) : undefined,
    });

    if (!genre) {
      return res.status(404).json({ message: "Genre not found" });
    }

    return res.status(200).json({
      message: "Genre updated successfully",
      genre,
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ message: "Genre name already exists" });
    }
    return res.status(500).json({
      message: "Failed to update genre",
      error: error.message,
    });
  }
};

export const deleteGenre = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return res.status(400).json({ message: "Valid genre id is required" });
    }

    const genre = await deleteGenreFromDb(id);
    if (!genre) {
      return res.status(404).json({ message: "Genre not found" });
    }

    return res.status(200).json({
      message: "Genre deleted successfully",
      genre,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete genre",
      error: error.message,
    });
  }
};
