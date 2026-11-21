import bcrypt from "bcrypt";
import mongoose from "mongoose";

import connectDB from "./db.js";
import UserModel from "./models/User.js";
import PostModel from "./models/Post.js";
import CommentModel from "./models/Comment.js";
import BookmarkModel from "./models/Bookmark.js";
import ReportModel from "./models/Report.js";
import appLogger from "./logger.js";

const USERS = [
  { username: "mod_admin", email: "mod@blog.local", password: "modpassword", role: "moderator" },
  { username: "alex_dev", email: "alex@blog.local", password: "userpassword", role: "user" },
  { username: "dan_k", email: "dan@blog.local", password: "userpassword", role: "user" },
];

const POSTS = [
  {
    title: "My notes on React hooks (useEffect and useState)",
    category: "Frontend",
    tags: ["react", "hooks", "javascript"],
    viewsCount: 45,
    authorEmail: "alex@blog.local",
    text: "When I first started learning React, useEffect was the most confusing part. The main rule that helped me is to always list dependencies properly and clean up async calls.\n\nIf you fetch data on page load, track loading and error states separately so empty data does not look like a broken server.",
  },
  {
    title: "Running MongoDB locally with Docker Compose",
    category: "DevOps",
    tags: ["docker", "mongodb", "backend"],
    viewsCount: 62,
    authorEmail: "alex@blog.local",
    text: "Installing MongoDB directly on Windows or Linux can get messy. Using a simple compose.yaml with mongo:7 image and a named volume saves a lot of time.\n\nJust remember to pass MONGO_INITDB_ROOT_USERNAME and MONGO_INITDB_ROOT_PASSWORD through a .env file and never commit real passwords to git.",
  },
  {
    title: "How JWT authentication works in Express",
    category: "Backend",
    tags: ["express", "jwt", "auth"],
    viewsCount: 89,
    authorEmail: "dan@blog.local",
    text: "In a MERN app, the backend signs a JWT token when the user logs in and sends it back. The frontend saves the token in localStorage and sends it in the Authorization header on protected requests.\n\nAlways check the user id on the server before updating or deleting a post, because hiding buttons on the frontend is not real security.",
  },
  {
    title: "Basic MongoDB indexes for faster queries",
    category: "Databases",
    tags: ["mongodb", "indexes", "performance"],
    viewsCount: 34,
    authorEmail: "dan@blog.local",
    text: "If your blog has thousands of posts, sorting by createdAt or filtering by category without indexes forces MongoDB to scan every document.\n\nAdding indexes directly on Mongoose schemas takes two lines of code and keeps pagination fast.",
  },
  {
    title: "CSS Grid vs Flexbox: when to use which",
    category: "Frontend",
    tags: ["css", "layout", "design"],
    viewsCount: 51,
    authorEmail: "alex@blog.local",
    text: "I usually use Flexbox for navbars, button groups, and single rows. For page layouts that need to stack cleanly on mobile screens (like 360px width), Grid or MUI Grid breakpoints make it much easier to avoid horizontal scrolling.",
  },
  {
    title: "Why GET requests should not change database state",
    category: "Backend",
    tags: ["http", "rest", "api"],
    viewsCount: 28,
    authorEmail: "mod@blog.local",
    text: "At first I incremented viewsCount inside GET /posts/:id, which meant pressing F5 ten times added ten fake views.\n\nMoving the view counter to POST /posts/:id/view with a short cooldown map fixes both the fake views problem and keeps GET read-only.",
  },
  {
    title: "Simple comment moderation rules for small blogs",
    category: "General",
    tags: ["moderation", "community"],
    viewsCount: 19,
    authorEmail: "mod@blog.local",
    text: "Instead of deleting reported comments completely, hiding them with a short moderation reason keeps the discussion clean while letting moderators review or restore a comment later if needed.",
  },
  {
    title: "Useful Git commands I keep forgetting",
    category: "General",
    tags: ["git", "tools"],
    viewsCount: 73,
    authorEmail: "dan@blog.local",
    text: "Quick reminder list for myself:\n- git status --short\n- git log --oneline -n 10\n- git tag v1.0.0\nKeeping commits small and clear makes it much easier to track what broke.",
  },
];

async function runSeed() {
  const ok = await connectDB();
  if (!ok) process.exit(1);

  try {
    const userByEmail = {};

    for (const u of USERS) {
      let user = await UserModel.findOne({ email: u.email });
      if (!user) {
        const passwordHash = await bcrypt.hash(u.password, 10);
        user = await UserModel.create({
          username: u.username,
          email: u.email,
          passwordHash,
          role: u.role,
        });
        appLogger.info(`Created user: ${u.email}`);
      }
      userByEmail[u.email] = user;
    }

    const postByTitle = {};
    for (const p of POSTS) {
      let post = await PostModel.findOne({ title: p.title });
      if (!post) {
        post = await PostModel.create({
          title: p.title,
          text: p.text,
          category: p.category,
          tags: p.tags,
          viewsCount: p.viewsCount,
          user: userByEmail[p.authorEmail]._id,
        });
        appLogger.info(`Created post: ${p.title}`);
      }
      postByTitle[p.title] = post;
    }

    const alex = userByEmail["alex@blog.local"];
    const dan = userByEmail["dan@blog.local"];
    const mod = userByEmail["mod@blog.local"];

    const p1 = postByTitle[POSTS[0].title];
    const p3 = postByTitle[POSTS[2].title];
    const p7 = postByTitle[POSTS[6].title];

    const seedComments = [
      { post: p1, user: dan, text: "Nice summary, useEffect cleanup tripped me up too.", isHidden: false },
      { post: p1, user: alex, text: "Thanks! Splitting empty state from error state also helped a lot.", isHidden: false },
      {
        post: p3,
        user: dan,
        text: "Free promo link spam!!! Visit fake-spam-site.test now!",
        isHidden: false,
        report: { reporter: alex, reason: "Spam link unrelated to the post", status: "open" },
      },
      {
        post: p7,
        user: dan,
        text: "Rude off-topic comment that was hidden earlier.",
        isHidden: true,
        moderationReason: "Off-topic and rude language",
        moderatedBy: mod,
        report: { reporter: alex, reason: "Rude comment", status: "resolved" },
      },
    ];

    for (const item of seedComments) {
      let comment = await CommentModel.findOne({
        post: item.post._id,
        user: item.user._id,
        text: item.text,
      });

      if (!comment) {
        comment = await CommentModel.create({
          post: item.post._id,
          user: item.user._id,
          text: item.text,
          isHidden: item.isHidden,
          moderationReason: item.moderationReason || "",
          moderatedBy: item.moderatedBy ? item.moderatedBy._id : null,
        });

        if (!item.isHidden) {
          await PostModel.findByIdAndUpdate(item.post._id, { $inc: { amountOfComments: 1 } });
        }
      }

      if (item.report) {
        const exists = await ReportModel.findOne({
          comment: comment._id,
          reporter: item.report.reporter._id,
        });
        if (!exists) {
          await ReportModel.create({
            comment: comment._id,
            post: item.post._id,
            reporter: item.report.reporter._id,
            reason: item.report.reason,
            status: item.report.status,
            resolvedBy: item.report.status === "resolved" ? mod._id : null,
          });
        }
      }
    }

    for (const post of [p3, p7]) {
      const exists = await BookmarkModel.findOne({ user: alex._id, post: post._id });
      if (!exists) {
        await BookmarkModel.create({ user: alex._id, post: post._id });
      }
    }

    appLogger.info("Seed finished");
  } finally {
    await mongoose.disconnect();
  }
}

runSeed().catch((err) => {
  appLogger.error(`Seed error: ${err.message}`);
  process.exit(1);
});
