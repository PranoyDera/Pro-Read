import {
  createChallengeInDb,
  deleteChallengeFromDb,
  getAllChallengesFromDb,
  getChallengeByIdFromDb,
  joinChallengeInDb,
  leaveChallengeInDb,
  updateChallengeInDb,
  updateChallengeProgressInDb,
} from "../models/challengeModel.js";

const toSlug = (text) =>
  String(text)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const getUserId = (req) =>
  req.user?.userId || req.user?.id || req.user?.adminId || null;

export const getChallenges = async (req, res) => {
  try {
    const userId = getUserId(req);
    const category = req.query?.category ? String(req.query.category) : null;
    const includeInactive = req.query?.includeInactive === "true";

    const challenges = await getAllChallengesFromDb({
      userId,
      activeOnly: !includeInactive,
      category,
    });

    const featuredChallenge = challenges.find((c) => c.is_featured) || null;
    const quests = challenges.filter((c) => !c.is_featured);

    return res.status(200).json({
      featuredChallenge,
      quests,
      challenges,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch challenges",
      error: error.message,
    });
  }
};

export const getChallengeById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return res.status(400).json({ message: "Valid challenge id is required" });
    }

    const userId = getUserId(req);
    const challenge = await getChallengeByIdFromDb(id, userId);

    if (!challenge) {
      return res.status(404).json({ message: "Challenge not found" });
    }

    return res.status(200).json({ challenge });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch challenge",
      error: error.message,
    });
  }
};

/**
 * Admin: Create a new challenge/quest for users to complete.
 */
export const createChallenge = async (req, res) => {
  try {
    const {
      title,
      category,
      description = null,
      progressTotal = null,
      progressUnit = null,
      rewardPoints = 0,
      rewardBadge = null,
      endsAt = null,
      isFeatured = false,
      isActive = true,
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: "Challenge title is required" });
    }

    if (!category || !String(category).trim()) {
      return res.status(400).json({ message: "Challenge category is required" });
    }

    const trimmedTitle = String(title).trim();
    const slug = `${toSlug(trimmedTitle)}-${Date.now().toString(36)}`;

    const challenge = await createChallengeInDb({
      title: trimmedTitle,
      slug,
      category: String(category).trim(),
      description: description ? String(description).trim() : null,
      progressTotal:
        progressTotal !== null && progressTotal !== undefined && progressTotal !== ""
          ? Number(progressTotal)
          : null,
      progressUnit: progressUnit ? String(progressUnit).trim() : null,
      rewardPoints: Number(rewardPoints) || 0,
      rewardBadge: rewardBadge ? String(rewardBadge).trim() : null,
      endsAt: endsAt || null,
      isFeatured: Boolean(isFeatured),
      isActive: Boolean(isActive),
      createdBy: getUserId(req),
    });

    return res.status(201).json({
      message: "Challenge created successfully",
      challenge,
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ message: "Challenge already exists" });
    }
    return res.status(500).json({
      message: "Failed to create challenge",
      error: error.message,
    });
  }
};

/**
 * Admin: Update an existing challenge.
 */
export const updateChallenge = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return res.status(400).json({ message: "Valid challenge id is required" });
    }

    const {
      title,
      category,
      description,
      progressTotal,
      progressUnit,
      rewardPoints,
      rewardBadge,
      endsAt,
      isFeatured,
      isActive,
    } = req.body;

    const trimmedTitle = title !== undefined ? String(title).trim() : undefined;
    if (trimmedTitle !== undefined && !trimmedTitle) {
      return res.status(400).json({ message: "Challenge title cannot be empty" });
    }

    const challenge = await updateChallengeInDb(id, {
      title: trimmedTitle,
      slug: trimmedTitle
        ? `${toSlug(trimmedTitle)}-${id}`
        : undefined,
      category:
        category !== undefined ? String(category).trim() : undefined,
      description:
        description !== undefined
          ? description
            ? String(description).trim()
            : null
          : undefined,
      progressTotal:
        progressTotal !== undefined
          ? progressTotal === null || progressTotal === ""
            ? null
            : Number(progressTotal)
          : undefined,
      progressUnit:
        progressUnit !== undefined
          ? progressUnit
            ? String(progressUnit).trim()
            : null
          : undefined,
      rewardPoints:
        rewardPoints !== undefined ? Number(rewardPoints) || 0 : undefined,
      rewardBadge:
        rewardBadge !== undefined
          ? rewardBadge
            ? String(rewardBadge).trim()
            : null
          : undefined,
      endsAt: endsAt !== undefined ? endsAt || null : undefined,
      isFeatured:
        isFeatured !== undefined ? Boolean(isFeatured) : undefined,
      isActive: isActive !== undefined ? Boolean(isActive) : undefined,
    });

    if (!challenge) {
      return res.status(404).json({ message: "Challenge not found" });
    }

    return res.status(200).json({
      message: "Challenge updated successfully",
      challenge,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update challenge",
      error: error.message,
    });
  }
};

/**
 * Admin: Delete a challenge.
 */
export const deleteChallenge = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) {
      return res.status(400).json({ message: "Valid challenge id is required" });
    }

    const challenge = await deleteChallengeFromDb(id);
    if (!challenge) {
      return res.status(404).json({ message: "Challenge not found" });
    }

    return res.status(200).json({
      message: "Challenge deleted successfully",
      challenge,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete challenge",
      error: error.message,
    });
  }
};

/**
 * User: Join a challenge.
 */
export const joinChallenge = async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const challengeId = Number(req.params.id);
    if (!challengeId) {
      return res.status(400).json({ message: "Valid challenge id is required" });
    }

    const result = await joinChallengeInDb(userId, challengeId);
    if (result.notFound) {
      return res.status(404).json({ message: "Active challenge not found" });
    }

    return res.status(result.alreadyJoined ? 200 : 201).json({
      message: result.alreadyJoined
        ? "Already joined this challenge"
        : "Joined challenge successfully",
      participation: result.participation,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to join challenge",
      error: error.message,
    });
  }
};

/**
 * User: Leave a challenge.
 */
export const leaveChallenge = async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const challengeId = Number(req.params.id);
    if (!challengeId) {
      return res.status(400).json({ message: "Valid challenge id is required" });
    }

    const removed = await leaveChallengeInDb(userId, challengeId);
    if (!removed) {
      return res.status(404).json({ message: "Challenge participation not found" });
    }

    return res.status(200).json({
      message: "Left challenge successfully",
      participation: removed,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to leave challenge",
      error: error.message,
    });
  }
};

/**
 * User: Submit/increment progress for a joined challenge.
 */
export const updateChallengeProgress = async (req, res) => {
  try {
    const userId = getUserId(req);
    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const challengeId = Number(req.params.id);
    if (!challengeId) {
      return res.status(400).json({ message: "Valid challenge id is required" });
    }

    const increment =
      req.body?.increment !== undefined ? Number(req.body.increment) : 1;
    if (Number.isNaN(increment)) {
      return res.status(400).json({ message: "Valid increment value is required" });
    }

    const result = await updateChallengeProgressInDb(
      userId,
      challengeId,
      increment
    );

    if (result.notFound) {
      return res.status(404).json({ message: "Challenge not found" });
    }
    if (result.notJoined) {
      return res
        .status(400)
        .json({ message: "Join the challenge before updating progress" });
    }

    return res.status(200).json({
      message: result.participation.is_completed
        ? "Challenge completed!"
        : "Challenge progress updated",
      participation: result.participation,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update challenge progress",
      error: error.message,
    });
  }
};
