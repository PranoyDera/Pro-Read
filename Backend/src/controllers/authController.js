import bcrypt from "bcrypt";
import {
  createUser,
  findUserByEmail,
  findUserById
} from "../models/userModel.js";
import { generateToken } from "../utils/token.js";
import {
  createSessionInDb,
  deactivateSessionByIdInDb,
  deactivateSessionByTokenInDb,
  getUserSessionsFromDb,
} from "../models/sessionModel.js";

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const isValidPhoneNumber = (phoneNumber) =>
  /^\+?[0-9][0-9\s-]{6,19}$/.test(phoneNumber);

const getClientIp = (req) => {
  const forwarded = req.headers["x-forwarded-for"];
  const rawIp =
    (typeof forwarded === "string" ? forwarded.split(",")[0].trim() : null) ||
    req.ip ||
    req.socket?.remoteAddress ||
    "";
  const cleaned = rawIp.replace(/^::ffff:/, "");
  return cleaned === "::1" ? "127.0.0.1" : cleaned || null;
};

export const signup = async (req, res) => {
  try {
    const { name, email, password, phoneNumber, gender, profilePic } = req.body;

    if (!name || !email || !password || !phoneNumber || !gender) {
      return res.status(400).json({
        message: "name, email, password, phoneNumber, and gender are required"
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "Please provide a valid email" });
    }

    if (String(password).length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long" });
    }

    const normalizedPhoneNumber = String(phoneNumber).trim();
    if (!isValidPhoneNumber(normalizedPhoneNumber)) {
      return res.status(400).json({
        message: "Please provide a valid phoneNumber (digits, space, hyphen, optional +)"
      });
    }

    const normalizedGender = String(gender).trim();
    if (!normalizedGender) {
      return res.status(400).json({ message: "gender is required" });
    }

    const normalizedProfilePic = profilePic ? String(profilePic).trim() : null;

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ message: "User already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await createUser({
      name,
      email,
      phoneNumber: normalizedPhoneNumber,
      gender: normalizedGender,
      profilePic: normalizedProfilePic,
      passwordHash
    });
    const token = generateToken({ userId: user.id, email: user.email });
    await createSessionInDb({
      userId: user.id,
      token,
      deviceInfo: req.headers["user-agent"] || "Unknown",
      ipAddress: getClientIp(req),
    });

    return res.status(201).json({
      message: "Signup successful",
      token,
      user
    });
  } catch (error) {
    return res.status(500).json({ message: "Signup failed", error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "email and password are required" });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken({ userId: user.id, email: user.email });
    await createSessionInDb({
      userId: user.id,
      token,
      deviceInfo: req.headers["user-agent"] || "Unknown",
      ipAddress: getClientIp(req),
    });

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone_number: user.phone_number,
        gender: user.gender,
        profile_pic: user.profile_pic,
        cover_pic: user.cover_pic,
        role: user.role,
        is_verified: user.is_verified,
        bio: user.bio,
        reason: user.reason,
        birth_date: user.birth_date,
        created_at: user.created_at,
        updated_at: user.updated_at
      }
    });
  } catch (error) {
    return res.status(500).json({ message: "Login failed", error: error.message });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const user = await findUserById(req.user.userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ user });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Failed to fetch user profile", error: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      await deactivateSessionByTokenInDb(token);
    }
    return res.status(200).json({ message: "Logout successful" });
  } catch (error) {
    return res.status(500).json({ message: "Logout failed", error: error.message });
  }
};

export const getMySessions = async (req, res) => {
  try {
    const sessions = await getUserSessionsFromDb(req.user.userId);
    return res.status(200).json({ sessions });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch sessions", error: error.message });
  }
};

export const revokeSession = async (req, res) => {
  try {
    const sessionId = Number(req.params.id);
    if (!sessionId) {
      return res.status(400).json({ message: "Valid session id is required" });
    }
    const session = await deactivateSessionByIdInDb(sessionId, req.user.userId);
    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }
    return res.status(200).json({ message: "Session revoked", session });
  } catch (error) {
    return res.status(500).json({ message: "Failed to revoke session", error: error.message });
  }
};

export const googleLogin = async (req, res) => {
  try {
    const { idToken, accessToken } = req.body;

    if (!idToken && !accessToken) {
      return res.status(400).json({ message: "Google token is required" });
    }

    let googleUser;
    if (idToken) {
      const verifyRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
      );
      if (!verifyRes.ok) {
        return res.status(401).json({ message: "Invalid Google ID token" });
      }
      googleUser = await verifyRes.json();
    } else {
      const userInfoRes = await fetch(
        "https://www.googleapis.com/oauth2/v3/userinfo",
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (!userInfoRes.ok) {
        return res.status(401).json({ message: "Invalid Google access token" });
      }
      googleUser = await userInfoRes.json();
    }

    const email = googleUser?.email;
    if (!email) {
      return res.status(400).json({ message: "Google account email not found" });
    }

    let user = await findUserByEmail(email);
    if (!user) {
      const randomPassword = await bcrypt.hash(
        `${email}-${Date.now()}-${Math.random()}`,
        10
      );
      user = await createUser({
        name: googleUser.name || email.split("@")[0],
        email,
        phoneNumber: "",
        gender: "prefer_not_to_say",
        profilePic: googleUser.picture || null,
        passwordHash: randomPassword,
      });
    }

    const token = generateToken({ userId: user.id, email: user.email });
    await createSessionInDb({
      userId: user.id,
      token,
      deviceInfo: req.headers["user-agent"] || "Unknown",
      ipAddress: getClientIp(req),
    });

    return res.status(200).json({
      message: "Google login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone_number: user.phone_number,
        gender: user.gender,
        profile_pic: user.profile_pic,
        cover_pic: user.cover_pic,
        role: user.role,
        is_verified: user.is_verified,
        bio: user.bio,
        reason: user.reason,
        birth_date: user.birth_date,
        created_at: user.created_at,
        updated_at: user.updated_at,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Google login failed",
      error: error.message,
    });
  }
};

