import pool, { checkDbConnection } from "../config/db.js";
import { createUsersTable } from "../models/userModel.js";
import { createStoriesTable } from "../models/storyModel.js";
import { createSeriesTables } from "../models/seriesModel.js";

const seedData = async () => {
  try {
    console.log("Checking database connection...");
    await checkDbConnection();

    // Ensure tables exist
    await createUsersTable();
    await createStoriesTable();
    await createSeriesTables();
    console.log("All prerequisite tables ensured.");

    // Fetch existing users (authors or readers)
    const { rows: users } = await pool.query(`
      SELECT id, name, email, role FROM users ORDER BY id ASC LIMIT 5
    `);

    if (users.length === 0) {
      console.log("No users found in database to seed series and stories for.");
      process.exit(0);
    }

    console.log(`Found ${users.length} users in database.`);
    const author = users[0];

    // Ensure user has 'author' role
    await pool.query(`UPDATE users SET role = 'author' WHERE id = $1`, [author.id]);
    console.log(`Using Author: ${author.name} (ID: ${author.id}, email: ${author.email})`);

    // Sample Series to create
    const sampleSeriesList = [
      {
        title: "Chronicles of the Starforged",
        genre: "Sci-Fi",
        description: "An epic space opera saga exploring humanity's voyage into the uncharted Kepler Expanse and the ancient artifacts awaiting them.",
        coverPic: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
        stories: [
          {
            title: "Episode 1: The Signal Beyond Neptune",
            genre: "Sci-Fi",
            readTime: "~5 min read",
            description: "<p>Deep in the outer frozen Kuiper Belt, an automated listening array detects an acoustic pulse oscillating through solid ice. Commander Elena Vance initiates an emergency reconnaissance aboard the scout ship <i>Aetherius</i>.</p>",
            coverPic: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1000&q=80",
          },
          {
            title: "Episode 2: The Monolith in the Mist",
            genre: "Sci-Fi",
            readTime: "~7 min read",
            description: "<p>Touching down upon the moon of Triton, Elena's squad uncovers a subterranean spire constructed of metamaterials that defy molecular thermodynamics.</p>",
            coverPic: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80",
          },
          {
            title: "Episode 3: Awakening the Core",
            genre: "Sci-Fi",
            readTime: "~6 min read",
            description: "<p>The glyphs on the spire pulse in sync with human heartbeat frequencies. When touching the nexus, Elena glimpses the destiny of extinct stellar civilizations.</p>",
            coverPic: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1000&q=80",
          }
        ]
      },
      {
        title: "Whispers of the Obsidian Veil",
        genre: "Dark Fantasy",
        description: "A dark gothic tale of ancient curses, rogue mages, and forbidden alchemy in the fractured kingdom of Valerius.",
        coverPic: "https://images.unsplash.com/photo-1514539079130-25950c84af65?auto=format&fit=crop&w=1200&q=80",
        stories: [
          {
            title: "Chapter 1: The Alchemist's Shadow",
            genre: "Dark Fantasy",
            readTime: "~4 min read",
            description: "<p>In the narrow cobblestone alleys of Blackwater, an apothecary receives a vial containing liquid nightshade laced with silver stardust.</p>",
            coverPic: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1000&q=80",
          },
          {
            title: "Chapter 2: The Silent Bell Tower",
            genre: "Dark Fantasy",
            readTime: "~6 min read",
            description: "<p>Whenever the midnight chime rings in the deserted abbey, another townsman forgets his mother tongue. Sister Theresa investigates the crypt below.</p>",
            coverPic: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1000&q=80",
          }
        ]
      }
    ];

    for (const seriesItem of sampleSeriesList) {
      // Check if series already exists
      const { rows: existingSeries } = await pool.query(
        `SELECT id FROM series WHERE title = $1 AND author_id = $2 AND is_deleted = FALSE`,
        [seriesItem.title, author.id]
      );

      let seriesId;
      if (existingSeries.length > 0) {
        seriesId = existingSeries[0].id;
        console.log(`Series "${seriesItem.title}" already exists (ID: ${seriesId}).`);
      } else {
        const { rows: newSeries } = await pool.query(
          `INSERT INTO series (author_id, title, description, cover_pic, genre)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id`,
          [author.id, seriesItem.title, seriesItem.description, seriesItem.coverPic, seriesItem.genre]
        );
        seriesId = newSeries[0].id;
        console.log(`Created Series "${seriesItem.title}" (ID: ${seriesId}).`);
      }

      // Insert stories and link them to the series
      let orderIndex = 1;
      for (const storyData of seriesItem.stories) {
        const { rows: existingStory } = await pool.query(
          `SELECT id FROM stories WHERE title = $1 AND author_id = $2 AND is_deleted = FALSE`,
          [storyData.title, author.id]
        );

        let storyId;
        if (existingStory.length > 0) {
          storyId = existingStory[0].id;
          await pool.query(`UPDATE stories SET series_id = $1 WHERE id = $2`, [seriesId, storyId]);
          console.log(`  Story "${storyData.title}" already exists (ID: ${storyId}) -> mapped to Series ID ${seriesId}.`);
        } else {
          const { rows: newStory } = await pool.query(
            `INSERT INTO stories (author_id, title, description, cover_pic, genre, read_time, status, series_id)
             VALUES ($1, $2, $3, $4, $5, $6, 'published', $7)
             RETURNING id`,
            [author.id, storyData.title, storyData.description, storyData.coverPic, storyData.genre, storyData.readTime, seriesId]
          );
          storyId = newStory[0].id;
          console.log(`  Created Story "${storyData.title}" (ID: ${storyId}) mapped to Series ID ${seriesId}.`);
        }
      }
    }

    console.log("Migration and seeding completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
};

seedData();
