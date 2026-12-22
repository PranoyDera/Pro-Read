import path from "path";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { checkDbConnection } from "./config/db.js";
import { createUsersTable } from "./models/userModel.js";
import { createAchievementsTable } from "./models/achievementsModel.js";
import { createStoriesTable } from "./models/storyModel.js";
import { createSeriesTables } from "./models/seriesModel.js";
import { createAdminsTable } from "./models/adminModel.js";
import { createCuratedCollectionsTable } from "./models/curatedCollectionModel.js";
import { createStaffPicksTable } from "./models/staffPicksModel.js";
import { createUserActivityTable } from "./models/userActivityModel.js";
import { createSessionsTable } from "./models/sessionModel.js";
import { createGenresTable } from "./models/genreModel.js";
import { createChallengesTable } from "./models/challengeModel.js";
import authRouter from "./routes/authRoutes.js";
import userRouter from "./routes/userRoutes.js";
import achievementsRouter from "./routes/achievementsRoutes.js";
import storyRouter from "./routes/storyRoutes.js";
import seriesRouter from "./routes/seriesRoutes.js";
import adminRouter from "./routes/adminRoutes.js";
import curatedCollectionRouter from "./routes/curatedCollectionRoutes.js";
import staffPicksRouter from "./routes/staffPicksRoutes.js";
import userActivityRouter from "./routes/userActivityRoutes.js";
import sessionRouter from "./routes/sessionRoutes.js";
import historyRouter from "./routes/historyRoutes.js";
import libraryRouter from "./routes/libraryRoutes.js";
import genreRouter from "./routes/genreRoutes.js";
import challengeRouter from "./routes/challengeRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

const PORT = process.env.PORT || 5000;

app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/achievements", achievementsRouter);
app.use("/api/stories", storyRouter);
app.use("/api/series", seriesRouter);
app.use("/api/admin", adminRouter);
app.use("/api/curated-collection", curatedCollectionRouter);
app.use("/api/staff-picks", staffPicksRouter);
app.use("/api/activity", userActivityRouter);
app.use("/api/sessions", sessionRouter);
app.use("/api/history", historyRouter);
app.use("/api/library", libraryRouter);
app.use("/api/genres", genreRouter);
app.use("/api/challenges", challengeRouter);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

const startServer = async () => {
  try {
    await checkDbConnection();
    await createUsersTable();
    console.log("Users table is ready");

    await createAdminsTable();
    console.log("Admins table is ready");

    await createAchievementsTable();
    console.log("Achievements table is ready");

    await createSeriesTables();
    console.log("Series tables are ready");

    await createCuratedCollectionsTable();

    await createStoriesTable();
    console.log("Stories table is ready");

    await createUserActivityTable();
    await createSessionsTable();
    await createGenresTable();
    await createChallengesTable();

    await createStaffPicksTable();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
