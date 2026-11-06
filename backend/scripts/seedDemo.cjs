/**
 * Demo data seeder — run explicitly, never on normal server startup.
 *
 * Usage:
 *   cd backend
 *   npm run db:setup               # create the database, tables and demo data
 *   npm run seed:demo              # seed only if demo users are missing
 *   npm run seed:demo -- --reset   # wipe demo-tagged data and reseed
 */

const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

const bcrypt = require("bcrypt");
const { Op } = require("sequelize");
const sequelize = require("../config/db_config.cjs");
require("../config/association.cjs");

const User = require("../model/usermodel.cjs");
const Blog = require("../model/blogmodel.cjs");

const DEMO_MARKER = "@readium.demo";
const DEMO_PASSWORD = "Demo@Readium1";

const demoUsers = [
  {
    name: "Alex Morgan",
    email: `alex.reader${DEMO_MARKER}`,
    role: "reader",
  },
  {
    name: "Jordan Blake",
    email: `jordan.author${DEMO_MARKER}`,
    role: "author",
  },
  {
    name: "Sam Rivera",
    email: `sam.author${DEMO_MARKER}`,
    role: "author",
  },
  {
    name: "Taylor Chen",
    email: `taylor.admin${DEMO_MARKER}`,
    role: "admin",
  },
];

// Local files under backend/uploads/demo keep the seeded site independent of
// remote image hosts. They are also served by GET /uploads/...
const coverByCategory = {
  "Web Development": "/uploads/demo/web-development.jpg",
  "Backend Development": "/uploads/demo/backend-development.jpg",
  "Artificial Intelligence": "/uploads/demo/artificial-intelligence.jpg",
  React: "/uploads/demo/react.jpg",
  "Software Engineering": "/uploads/demo/software-engineering.jpg",
  "UI/UX": "/uploads/demo/ui-ux.jpg",
  "Career & Learning": "/uploads/demo/career-learning.jpg",
  "Developer Productivity": "/uploads/demo/developer-productivity.jpg",
  "Technology Trends": "/uploads/demo/technology-trends.jpg",
  General: "/uploads/demo/general.jpg",
};

const slugify = (title) =>
  title
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

const demoPosts = [
  {
    title: "Why Component Composition Still Beats Inheritance in 2026",
    category: "Web Development",
    tags: ["React", "Architecture", "Frontend"],
    status: "published",
    featured: true,
    views: 2840,
    authorIndex: 0,
    content: `Modern frontends reward teams that think in composition rather than class hierarchies. When you build UIs as small, focused pieces with explicit props, you get predictable behavior and easier refactors.

## Start with responsibilities

A button should know how to look clickable. A form field should know how to validate input. A page should orchestrate layout—not reimplement every primitive.

## Composition patterns that scale

1. Container/presentational splits keep data fetching away from markup.
2. Render props and hooks replace fragile base classes.
3. Slot-style APIs (\`children\`, compound components) reduce prop drilling.

The teams shipping fastest today treat components like LEGO blocks: interchangeable, testable, and boring in the best way.`,
  },
  {
    title: "Building REST APIs That Frontend Teams Actually Enjoy",
    category: "Backend Development",
    tags: ["Node.js", "API Design", "Express"],
    status: "published",
    featured: true,
    views: 1920,
    authorIndex: 0,
    content: `Great APIs feel obvious after the first integration. That doesn't happen by accident—it comes from consistent naming, predictable errors, and payloads shaped for real screens.

## Design for the UI first

Before you finalize an endpoint, sketch the screen it powers. If the frontend needs three round trips for one view, your API is under-designed.

## Error contracts matter

Return machine-readable codes, human-readable messages, and never leak stack traces. A frontend can show helpful recovery UI when errors are structured.

## Versioning without drama

Prefer additive changes. When breaking is unavoidable, communicate deprecations early and document migration paths in your README—not in Slack threads that disappear.`,
  },
  {
    title: "Practical Prompt Engineering for Everyday Developers",
    category: "Artificial Intelligence",
    tags: ["AI", "Productivity", "LLMs"],
    status: "published",
    views: 3410,
    authorIndex: 1,
    content: `You don't need a PhD to get reliable output from language models. You need constraints, examples, and a habit of iterating like you would on any other code review.

## Give the model a job title

"Act as a senior backend engineer reviewing this Express route" produces sharper feedback than "check my code."

## Show one good example

One high-quality input/output pair beats ten paragraphs of instructions. Models pattern-match faster than they philosophize.

## Verify, then trust

Use AI to draft tests, migrations, and documentation—but run the tests, read the diff, and keep ownership of architectural decisions.`,
  },
  {
    title: "The Case for Boring Technology in Side Projects",
    category: "Software Engineering",
    tags: ["Career", "Stack", "Learning"],
    status: "published",
    views: 980,
    authorIndex: 1,
    content: `Side projects die from toolchain fatigue long before they die from bad ideas. MySQL, Express, and React aren't flashy—but they're well documented, easy to deploy, and simple to debug at 11 p.m.

When learning is the goal, shrink the unknowns. Ship one complete feature end-to-end before swapping in the next trendy library.

Boring stacks compound: authentication, file uploads, and role-based access become reusable muscle memory instead of one-off experiments.`,
  },
  {
    title: "Responsive Layouts Without Fighting Your CSS",
    category: "UI/UX",
    tags: ["CSS", "Design", "Mobile"],
    status: "published",
    views: 1560,
    authorIndex: 0,
    content: `Most layout bugs come from fixed widths pretending the viewport is constant. Fluid grids, \`minmax()\`, and container-aware spacing fix 90% of overflow issues.

## Mobile-first isn't a slogan

Design the narrowest useful layout first. When desktop gets extra columns, you're enhancing—not repairing—a broken base.

## Touch targets and readability

Interactive elements need breathing room. Body text around 16–18px with generous line-height keeps long articles comfortable on phones.

Test on real devices once per sprint. Emulators miss scroll jank and keyboard overlap every time.`,
  },
  {
    title: "Understanding JWT Authentication Flows in Full-Stack Apps",
    category: "Web Development",
    tags: ["JWT", "Security", "Authentication"],
    status: "published",
    views: 2210,
    authorIndex: 0,
    content: `JWTs are stateless credentials: the server signs a payload, the client stores the token, and each request proves identity without a session table.

## What belongs in the payload

Keep it minimal—user ID and expiry. Never embed roles that can't be revoked without waiting for token expiration unless you maintain a denylist.

## Refresh and logout

Short-lived access tokens plus refresh rotation reduce risk. Logout must invalidate client storage and, when possible, server-side refresh tokens.

## Authorization is separate

Authentication answers "who are you?" Authorization answers "what may you do?" Protect every sensitive route on the server—UI hiding alone is not security.`,
  },
  {
    title: "From Junior to Mid-Level: Skills That Actually Transfer",
    category: "Career & Learning",
    tags: ["Career", "Growth", "Mindset"],
    status: "published",
    views: 4100,
    authorIndex: 1,
    content: `Titles vary by company, but mid-level engineers consistently demonstrate ownership, communication, and debugging under uncertainty.

## You estimate with evidence

Instead of guessing "two days," you break work into tasks, name risks, and update stakeholders when reality shifts.

## You write for the next reader

Code comments explain why. PR descriptions include test steps. Documentation is part of shipping—not a bonus chore.

## You reduce chaos

Flaky tests get fixed. Mysterious bugs get reproduction steps. Production incidents get short write-ups. That's how teams trust you with bigger problems.`,
  },
  {
    title: "Optimizing React Renders Without Premature Memoization",
    category: "React",
    tags: ["React", "Performance", "Hooks"],
    status: "published",
    views: 1750,
    authorIndex: 0,
    content: `Reach for \`useMemo\` and \`useCallback\` after you measure—not because a blog post told you to. Most render issues come from state living too high in the tree or unstable object references passed to memoized children.

## Profile first

React DevTools Profiler shows which components re-render and why. Fix data flow before sprinkling memo everywhere.

## Colocate state

If toggling a modal re-renders your entire feed, the modal state probably belongs closer to the button that opens it.

## Lists and keys

Stable keys and pagination beat virtualizing a list you haven't proven is slow. Ship the simple version, then optimize with data.`,
  },
  {
    title: "Designing Database Schemas for Content Platforms",
    category: "Backend Development",
    tags: ["MySQL", "Sequelize", "Data Modeling"],
    status: "published",
    views: 1320,
    authorIndex: 1,
    content: `Blog platforms look simple until you account for drafts, scheduled posts, ownership, and moderation. Start with clear ownership keys—every post belongs to a user—and enforce them in controllers, not just the UI.

## Status fields beat boolean soup

A \`status\` enum (\`published\`, \`draft\`, \`scheduled\`) keeps queries readable. Boolean combinations (\`isDraft\`, \`isPublished\`) rot quickly.

## Index what you filter

Category listings, author dashboards, and slug lookups all deserve indexes once traffic grows. Sequelize makes iteration easy; plan migrations before launch anyway.

## Soft deletes are optional

Hard deletes with cascade rules are fine for personal blogs. For multi-tenant platforms, consider soft deletes and audit trails early.`,
  },
  {
    title: "How to Run Effective Engineering Demos",
    category: "Developer Productivity",
    tags: ["Communication", "Demos", "Portfolio"],
    status: "published",
    views: 890,
    authorIndex: 2,
    content: `Demos fail when they try to prove everything at once. Pick three flows—read, create, administer—and seed realistic data so the audience focuses on your decisions, not empty states.

## Narrate the problem first

Thirty seconds on who the user is and what they need frames every click that follows.

## Show guardrails

Attempt an unauthorized action on purpose. Proving RBAC works is more convincing than claiming it in a slide.

## Keep a reset script

Seeded demo environments should be reproducible. One command to restore known-good data saves you before every interview or client call.`,
  },
  {
    title: "Draft: Upcoming Series on Edge Deployment",
    category: "Technology Trends",
    tags: ["Edge", "DevOps", "Draft"],
    status: "draft",
    views: 0,
    authorIndex: 1,
    content: `This draft outlines a multi-part series comparing edge functions, traditional VPS hosting, and serverless for content-heavy applications. Publication pending final benchmarks.`,
  },
  {
    title: "Scheduled: State of CSS Container Queries",
    category: "Web Development",
    tags: ["CSS", "Frontend", "Scheduled"],
    status: "scheduled",
    scheduledDaysFromNow: 14,
    views: 0,
    authorIndex: 1,
    content: `Container queries let components respond to their parent instead of the viewport—a shift that simplifies card grids and embedded widgets. This post will go live after browser support notes are finalized.`,
  },
  {
    title: "Securing File Uploads in Node Applications",
    category: "Software Engineering",
    tags: ["Security", "Multer", "Cloudinary"],
    status: "published",
    views: 2030,
    authorIndex: 0,
    content: `File uploads are an easy footgun. Validate MIME types, enforce size limits, store files outside the web root or in object storage, and never trust original filenames for disk paths.

When using Cloudinary or S3, keep secrets on the server. The frontend should upload through your API or use short-lived signed URLs—never embed API secrets in client bundles.

Scan uploads when handling user-generated content at scale. For portfolio apps, strict type and size validation plus a CDN is usually enough.`,
  },
];

const excerptFrom = (text, limit = 200) => {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > limit ? `${flat.slice(0, limit)}…` : flat;
};

async function wipeDemoData() {
  const demoUserRows = await User.findAll({
    where: { email: { [Op.like]: `%${DEMO_MARKER}` } },
  });
  const demoUserIds = demoUserRows.map((u) => u.userid);

  if (demoUserIds.length) {
    await Blog.destroy({ where: { userid: demoUserIds } });
    await User.destroy({ where: { userid: demoUserIds } });
  }

  console.log("Removed previous demo users and their posts.");
}

async function seedDemoData({ quiet = false } = {}) {
  const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 12);
  const createdUsers = [];

  for (const profile of demoUsers) {
    const [user] = await User.findOrCreate({
      where: { email: profile.email },
      defaults: {
        name: profile.name,
        email: profile.email,
        password: hashedPassword,
        role: profile.role,
      },
    });
    createdUsers.push(user);
  }

  const authors = createdUsers.filter((u) => u.role === "author" || u.role === "admin");

  for (let i = 0; i < demoPosts.length; i++) {
    const post = demoPosts[i];
    const author = authors[post.authorIndex % authors.length];
    const slug = slugify(post.title);
    const daysAgo = demoPosts.length - i;

    const publishedAt =
      post.status === "published"
        ? new Date(Date.now() - daysAgo * 86400000 * 2)
        : null;

    const scheduledAt =
      post.status === "scheduled"
        ? new Date(Date.now() + (post.scheduledDaysFromNow || 7) * 86400000)
        : null;

    await Blog.findOrCreate({
      where: { slug },
      defaults: {
        title: post.title,
        slug,
        excerpt: excerptFrom(post.content),
        content: post.content,
        coverImage: coverByCategory[post.category] || coverByCategory.General,
        category: post.category,
        tags: post.tags,
        status: post.status,
        featured: !!post.featured,
        views: post.views || 0,
        likes: post.views ? Math.floor(post.views * 0.12) + 5 : 0,
        userid: author.userid,
        publishedAt,
        scheduledAt,
      },
    });
  }

  if (quiet) return createdUsers;

  console.log("\n✅ Demo data seeded successfully.\n");
  console.log("Demo accounts (password for all):", DEMO_PASSWORD);
  console.log("─────────────────────────────────────────────");
  createdUsers.forEach((u) => {
    console.log(`  ${u.role.padEnd(8)} → ${u.email}`);
  });
  console.log("─────────────────────────────────────────────\n");
  return createdUsers;
}

async function main() {
  const shouldReset = process.argv.includes("--reset");

  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: process.env.DB_SYNC_ALTER === "true" });

    if (shouldReset) {
      await wipeDemoData();
    }

    const existingDemo = await User.count({
      where: { email: { [Op.like]: `%${DEMO_MARKER}` } },
    });

    if (existingDemo > 0 && !shouldReset) {
      console.log("Demo data already exists. Run with --reset to reseed.");
      process.exit(0);
    }

    await seedDemoData();
    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error.message);
    console.error(
      "Is MySQL running in XAMPP? Check backend/.env, then try `npm run db:setup`."
    );
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  DEMO_MARKER,
  DEMO_PASSWORD,
  wipeDemoData,
  seedDemoData,
  main,
};
