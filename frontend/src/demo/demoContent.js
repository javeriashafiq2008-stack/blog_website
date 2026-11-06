/**
 * Demo fixtures used by the frontend-only demo mode.
 *
 * These records intentionally mirror the shape returned by the Express API so
 * every screen (home, article, author studio, admin console) renders exactly
 * the same way with or without a backend. All people and stories are fictional.
 */

export const DEMO_PASSWORD = "Demo@Readium1";

export const DEMO_ACCOUNTS = [
  {
    key: "reader",
    label: "Reader",
    name: "Alex Morgan",
    email: "alex.reader@readium.demo",
    role: "reader",
    tagline: "Read, search and like stories",
  },
  {
    key: "author",
    label: "Author",
    name: "Jordan Blake",
    email: "jordan.author@readium.demo",
    role: "author",
    tagline: "Author studio, drafts and publishing",
  },
  {
    key: "admin",
    label: "Admin",
    name: "Taylor Chen",
    email: "taylor.admin@readium.demo",
    role: "admin",
    tagline: "Users, roles, stats and moderation",
  },
];

export const DEMO_USERS = [
  {
    userid: "demo-user-alex",
    name: "Alex Morgan",
    email: "alex.reader@readium.demo",
    role: "reader",
    profileImage: null,
  },
  {
    userid: "demo-user-jordan",
    name: "Jordan Blake",
    email: "jordan.author@readium.demo",
    role: "author",
    profileImage: null,
  },
  {
    userid: "demo-user-sam",
    name: "Sam Rivera",
    email: "sam.author@readium.demo",
    role: "author",
    profileImage: null,
  },
  {
    userid: "demo-user-taylor",
    name: "Taylor Chen",
    email: "taylor.admin@readium.demo",
    role: "admin",
    profileImage: null,
  },
];

export const DEMO_COVER_BY_CATEGORY = {
  "Web Development": "/demo/covers/web-development.jpg",
  "Backend Development": "/demo/covers/backend-development.jpg",
  "Artificial Intelligence": "/demo/covers/artificial-intelligence.jpg",
  React: "/demo/covers/react.jpg",
  "Software Engineering": "/demo/covers/software-engineering.jpg",
  "UI/UX": "/demo/covers/ui-ux.jpg",
  "Career & Learning": "/demo/covers/career-learning.jpg",
  "Developer Productivity": "/demo/covers/developer-productivity.jpg",
  "Technology Trends": "/demo/covers/technology-trends.jpg",
  General: "/demo/covers/general.jpg",
};

export const DEMO_FALLBACK_COVER = "/demo/covers/general.jpg";

const JORDAN = "jordan.author@readium.demo";
const SAM = "sam.author@readium.demo";
const TAYLOR = "taylor.admin@readium.demo";

export const DEMO_POSTS = [
  {
    title: "Why Component Composition Still Beats Inheritance in 2026",
    category: "Web Development",
    tags: ["React", "Architecture", "Frontend"],
    status: "published",
    featured: true,
    views: 2840,
    author: JORDAN,
    daysAgo: 6,
    content: `Modern frontends reward teams that think in composition rather than class hierarchies. When you build UIs as small, focused pieces with explicit props, you get predictable behavior and easier refactors.

## Start with responsibilities

A button should know how to look clickable. A form field should know how to validate input. A page should orchestrate layout — not reimplement every primitive.

## Composition patterns that scale

1. Container and presentational splits keep data fetching away from markup.
2. Render props and hooks replace fragile base classes.
3. Slot-style APIs such as children and compound components reduce prop drilling.

The teams shipping fastest today treat components like building blocks: interchangeable, testable, and boring in the best possible way. That predictability is what lets a product team move quickly without turning the design system into a museum of one-off exceptions.`,
  },
  {
    title: "Building REST APIs That Frontend Teams Actually Enjoy",
    category: "Backend Development",
    tags: ["Node.js", "API Design", "Express"],
    status: "published",
    featured: true,
    views: 1920,
    author: JORDAN,
    daysAgo: 13,
    content: `Great APIs feel obvious after the first integration. That does not happen by accident — it comes from consistent naming, predictable errors, and payloads shaped for real screens.

## Design for the UI first

Before you finalize an endpoint, sketch the screen it powers. If the frontend needs three round trips for one view, your API is under-designed.

## Error contracts matter

Return machine-readable codes, human-readable messages, and never leak stack traces. A frontend can show helpful recovery UI when errors are structured. Nothing slows a team down like guessing whether a failed request meant "not found", "not allowed", or "the database is on fire".

## Versioning without drama

Prefer additive changes. When breaking is unavoidable, communicate deprecations early and document migration paths in your README — not in chat threads that disappear when someone changes jobs.`,
  },
  {
    title: "Practical Prompt Engineering for Everyday Developers",
    category: "Artificial Intelligence",
    tags: ["AI", "Productivity", "LLMs"],
    status: "published",
    views: 3410,
    author: SAM,
    daysAgo: 20,
    content: `You do not need a PhD to get reliable output from language models. You need constraints, examples, and a habit of iterating like you would on any other code review.

## Give the model a job title

"Act as a senior backend engineer reviewing this Express route" produces sharper feedback than "check my code". The role sets the vocabulary and the level of scrutiny you expect.

## Show one good example

One high-quality input and output pair beats ten paragraphs of instructions. Models pattern-match faster than they philosophize.

## Verify, then trust

Use AI to draft tests, migrations, and documentation — but run the tests, read the diff, and keep ownership of architectural decisions. The model is a fast junior collaborator with endless patience, not an authority.

## Build a personal prompt library

Keep the prompts that worked. A short, versioned collection of templates for code review, debugging, and writing saves more time than any single clever prompt.`,
  },
  {
    title: "The Case for Boring Technology in Side Projects",
    category: "Software Engineering",
    tags: ["Career", "Stack", "Learning"],
    status: "published",
    views: 980,
    author: SAM,
    daysAgo: 27,
    content: `Side projects die from toolchain fatigue long before they die from bad ideas. MySQL, Express, and React are not flashy — but they are well documented, easy to deploy, and simple to debug at 11 p.m.

When learning is the goal, shrink the unknowns. Ship one complete feature end-to-end before swapping in the next trendy library.

Boring stacks compound: authentication, file uploads, and role-based access become reusable muscle memory instead of one-off experiments. The confidence you gain from finishing something small is worth more than the bragging rights of starting something exotic.

## A useful rule

If you cannot explain how you would debug the stack at 2 a.m., it is too clever for a side project. Save the experiments for a spike branch and keep the main path walkable.`,
  },
  {
    title: "Responsive Layouts Without Fighting Your CSS",
    category: "UI/UX",
    tags: ["CSS", "Design", "Mobile"],
    status: "published",
    views: 1560,
    author: JORDAN,
    daysAgo: 34,
    content: `Most layout bugs come from fixed widths pretending the viewport is constant. Fluid grids, minmax(), and container-aware spacing fix the majority of overflow issues before they reach production.

## Mobile-first is not a slogan

Design the narrowest useful layout first. When desktop gets extra columns, you are enhancing a working page — not repairing a broken base.

## Touch targets and readability

Interactive elements need breathing room. Body text around 16 to 18 pixels with generous line-height keeps long articles comfortable on phones.

## Test the awkward middle

The 768 pixel tablet and the 1400 pixel ultrawide are where hand-wavy layouts fall apart. Resize slowly once per feature and watch what wraps, clips, or stretches. Test on a real device each sprint too; emulators miss scroll jank and keyboard overlap every time.`,
  },
  {
    title: "Understanding JWT Authentication Flows in Full-Stack Apps",
    category: "Web Development",
    tags: ["JWT", "Security", "Authentication"],
    status: "published",
    views: 2210,
    author: JORDAN,
    daysAgo: 41,
    content: `JWTs are stateless credentials: the server signs a payload, the client stores the token, and each request proves identity without a session table.

## What belongs in the payload

Keep it minimal — user ID and expiry. Never embed roles that cannot be revoked without waiting for token expiration unless you maintain a denylist.

## Refresh and logout

Short-lived access tokens plus refresh rotation reduce risk. Logout must invalidate client storage and, when possible, server-side refresh tokens.

## Authorization is separate

Authentication answers "who are you?" Authorization answers "what may you do?" Protect every sensitive route on the server. Hiding a button in the UI is a design decision, not a security control.

## A debugging habit

When a protected request fails, check three things in order: the Authorization header format, the token expiry, and the user lookup. Most "random" 401s are one of those three.`,
  },
  {
    title: "From Junior to Mid-Level: Skills That Actually Transfer",
    category: "Career & Learning",
    tags: ["Career", "Growth", "Mindset"],
    status: "published",
    views: 4100,
    author: SAM,
    daysAgo: 48,
    content: `Titles vary by company, but mid-level engineers consistently demonstrate ownership, communication, and debugging under uncertainty.

## You estimate with evidence

Instead of guessing "two days", you break work into tasks, name the risks, and update stakeholders when reality shifts. Estimates are forecasts, not promises, and saying so early builds trust.

## You write for the next reader

Code comments explain why. Pull request descriptions include test steps. Documentation is part of shipping — not a bonus chore.

## You reduce chaos

Flaky tests get fixed. Mysterious bugs get reproduction steps. Production incidents get short write-ups. That is how teams learn to trust you with bigger problems.

## You ask better questions

Juniors ask "how do I fix this?" Mid-level engineers ask "what did we expect, what happened, and what changed recently?" The second question usually finds the bug faster.`,
  },
  {
    title: "Optimizing React Renders Without Premature Memoization",
    category: "React",
    tags: ["React", "Performance", "Hooks"],
    status: "published",
    views: 1750,
    author: JORDAN,
    daysAgo: 55,
    content: `Reach for useMemo and useCallback after you measure — not because a blog post told you to. Most render issues come from state living too high in the tree or unstable object references passed to memoized children.

## Profile first

React DevTools Profiler shows which components re-render and why. Fix data flow before sprinkling memo everywhere.

## Colocate state

If toggling a modal re-renders your entire feed, the modal state probably belongs closer to the button that opens it. Lifting state is powerful, but lifting too much turns every keystroke into a page-level event.

## Lists and keys

Stable keys and pagination beat virtualizing a list you have not proven is slow. Ship the simple version, then optimize with data.

## Measure the user experience

A 4 millisecond render is not the problem. Time to first meaningful paint, layout shift, and input latency are. Optimize the number a user can feel.`,
  },
  {
    title: "Designing Database Schemas for Content Platforms",
    category: "Backend Development",
    tags: ["MySQL", "Sequelize", "Data Modeling"],
    status: "published",
    views: 1320,
    author: SAM,
    daysAgo: 62,
    content: `Blog platforms look simple until you account for drafts, scheduled posts, ownership, and moderation. Start with clear ownership keys — every post belongs to a user — and enforce them in controllers, not just the UI.

## Status fields beat boolean soup

A status enum with published, draft, and scheduled keeps queries readable. Boolean combinations such as isDraft and isPublished rot quickly and make "what is the current state?" a puzzle.

## Index what you filter

Category listings, author dashboards, and slug lookups all deserve indexes once traffic grows. Sequelize makes iteration easy; plan migrations before launch anyway.

## Soft deletes are optional

Hard deletes with cascade rules are fine for personal blogs. For multi-tenant platforms, consider soft deletes and audit trails early. The cost of adding them later is much higher than the cost of a nullable deletedAt column today.

## Write down the rules

A short schema document that names the ownership and visibility rules prevents a surprising number of bugs.`,
  },
  {
    title: "How to Run Effective Engineering Demos",
    category: "Developer Productivity",
    tags: ["Communication", "Demos", "Portfolio"],
    status: "published",
    views: 890,
    author: TAYLOR,
    daysAgo: 69,
    content: `Demos fail when they try to prove everything at once. Pick three flows — read, create, administer — and seed realistic data so the audience focuses on your decisions, not empty states.

## Narrate the problem first

Thirty seconds on who the user is and what they need frames every click that follows. A demo without a problem statement is just a tour of buttons.

## Show guardrails

Attempt an unauthorized action on purpose. Proving role-based access works is more convincing than claiming it in a slide.

## Keep a reset script

Seeded demo environments should be reproducible. One command to restore known-good data saves you before every interview or client call.

## End with the trade-offs

Say what you would build next and what you deliberately skipped. Senior engineers are judged on judgment, not on the number of features on screen.`,
  },
  {
    title: "Securing File Uploads in Node Applications",
    category: "Software Engineering",
    tags: ["Security", "Multer", "Cloudinary"],
    status: "published",
    views: 2030,
    author: JORDAN,
    daysAgo: 76,
    content: `File uploads are an easy footgun. Validate MIME types, enforce size limits, store files outside the web root or in object storage, and never trust original filenames for disk paths.

When using Cloudinary or S3, keep secrets on the server. The frontend should upload through your API or use short-lived signed URLs — never embed API secrets in client bundles.

Scan uploads when handling user-generated content at scale. For portfolio apps, strict type and size validation plus a CDN is usually enough.

## Practical checklist

1. Whitelist image formats and verify the magic bytes when it matters.
2. Rename files with a generated identifier.
3. Set a hard size limit and return a helpful error.
4. Strip metadata if privacy is a concern.
5. Serve uploads with a restrictive Content-Type and a long cache header.`,
  },
  {
    title: "Design Tokens: The Contract Between Design and Code",
    category: "UI/UX",
    tags: ["Design Systems", "CSS", "Collaboration"],
    status: "published",
    views: 1180,
    author: SAM,
    daysAgo: 83,
    content: `A design token is a named decision: the spacing unit, the brand color, the radius of a card. When those names live in one place, design and engineering stop negotiating hex codes in every pull request.

## Start smaller than you think

Most products need a few dozen tokens, not a thousand. Begin with color, spacing, typography scale, radius, and elevation. Add semantic tokens only when a real component needs them.

## Name by role, not by value

"Color surface raised" survives a rebrand. "Gray 100" does not. The same applies to typography: "body small" is more stable than "14 medium".

## Keep the pipeline boring

A JSON source of truth can generate CSS variables and a theme object. If the pipeline needs a dedicated meeting every week, it is too complicated for the team it serves.

## Document with examples

A token page with live usage beats a spreadsheet. Show the component, the token, and the reason — future you will forget the reason.`,
  },
  {
    title: "When to Reach for an ORM (and When to Write SQL)",
    category: "Backend Development",
    tags: ["SQL", "Sequelize", "Performance"],
    status: "published",
    views: 1460,
    author: TAYLOR,
    daysAgo: 90,
    content: `ORMs are excellent at the boring 80 percent: CRUD, associations, validation, and migrations that do not surprise you. They are less excellent when a report needs a window function or a query plan you can actually read.

## Use the ORM for the product

Everyday reads and writes benefit from type safety, consistent hooks, and less duplicated SQL. The productivity gain is real, especially on small teams.

## Drop to SQL when the data shape is the hard part

Leaderboards, cohort analysis, recursive trees, and bulk updates are usually clearer as SQL. A well-named repository function that runs a hand-written query is not a failure of architecture.

## Watch the N plus 1

Eager loading is not magic. Log queries in development, count them per request, and fix the obvious loops before optimizing anything else.

## Keep migrations reversible

Whether you use an ORM or raw SQL, every schema change should have a way back. The ability to roll back calmly is worth more than the elegance of the forward path.`,
  },
  {
    title: "Accessibility Is a Performance Feature",
    category: "UI/UX",
    tags: ["Accessibility", "Performance", "HTML"],
    status: "published",
    views: 1120,
    author: JORDAN,
    daysAgo: 97,
    content: `Accessible interfaces tend to be fast interfaces. Semantic HTML, visible focus states, and sensible heading order reduce the amount of JavaScript needed to make a page understandable.

## The cheap wins

Use buttons for buttons and links for navigation. Label every input. Keep a visible focus ring. These four habits solve more real-world problems than a library of ARIA attributes.

## Contrast is not decoration

Muted gray text looks elegant in a mockup and disappears on a laptop in a bright room. Test body copy at the smallest size you actually ship.

## Motion should be optional

Respect prefers-reduced-motion. A page that makes someone dizzy is not a delightful experience, no matter how smooth the animation is.

## Test with the keyboard

Tab through the whole flow once per feature. If you cannot reach the submit button, neither can a large group of users — and your automated tests probably cannot either.`,
  },
  {
    title: "Shipping Your First Portfolio Project Without Losing the Plot",
    category: "Career & Learning",
    tags: ["Portfolio", "Shipping", "Interviews"],
    status: "published",
    featured: true,
    views: 2650,
    author: SAM,
    daysAgo: 104,
    content: `A portfolio project is not judged by how many libraries it imports. It is judged by whether a stranger can understand the problem, use the product, and see how you think.

## Pick a problem with edges

A blog is fine if it has real decisions: roles, drafts, scheduling, uploads, moderation. Those edges are where interviewers find something to talk about.

## Make the first screen do work

Recruiters will not create an account to see whether your app is good. Seed realistic content, offer a one-click demo, and make the main flow visible immediately.

## Write the README for a busy reader

Architecture, setup in three commands, demo accounts, and one paragraph on trade-offs. Screenshots help more than a wall of badges.

## Deploy the frontend, document the backend

Serverless hosting cannot run a local MySQL instance. Hosting the client and explaining how to run the API locally is a legitimate, honest architecture. Name the limitation before someone else does.

## Finish

A small, complete project beats three ambitious repos with empty READMEs. Shipping is the skill.`,
  },
  {
    title: "Draft: Upcoming Series on Edge Deployment",
    category: "Technology Trends",
    tags: ["Edge", "DevOps", "Draft"],
    status: "draft",
    views: 0,
    author: JORDAN,
    daysAgo: 2,
    content: `This draft outlines a multi-part series comparing edge functions, traditional VPS hosting, and serverless for content-heavy applications.

The first part will benchmark cold starts for a typical API route. The second will compare the operational cost of a small MySQL instance against a managed database. Publication is pending final benchmarks and a rewrite of the caching section.`,
  },
  {
    title: "Scheduled: State of CSS Container Queries",
    category: "Web Development",
    tags: ["CSS", "Frontend", "Scheduled"],
    status: "scheduled",
    views: 0,
    author: SAM,
    daysAgo: 1,
    scheduledInDays: 12,
    content: `Container queries let components respond to their parent instead of the viewport — a shift that simplifies card grids and embedded widgets.

This post will go live after the browser support notes and the interactive demo are finalized. The draft covers responsive cards, container units, and the cases where a media query is still the right tool.`,
  },
  {
    title: "Draft: Notes on Building a Design System From Scratch",
    category: "UI/UX",
    tags: ["Design Systems", "Process", "Draft"],
    status: "draft",
    views: 0,
    author: TAYLOR,
    daysAgo: 4,
    content: `Working notes for a practical design system series. The core argument: start with the components the product already duplicates, not with a beautiful token page nobody uses.

Sections still to write: auditing existing screens, naming conventions, the first five components, and how to keep the system alive after launch.`,
  },
];

export const DEMO_CATEGORIES = [
  "All",
  "Web Development",
  "Backend Development",
  "Artificial Intelligence",
  "React",
  "Software Engineering",
  "UI/UX",
  "Career & Learning",
  "Developer Productivity",
  "Technology Trends",
];

export const coverForCategory = (category) =>
  DEMO_COVER_BY_CATEGORY[category] || DEMO_FALLBACK_COVER;
