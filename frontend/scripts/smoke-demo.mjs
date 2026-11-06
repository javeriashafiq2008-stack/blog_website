/**
 * Headless smoke test for the browser-only demo API.
 *
 *   cd frontend && npm run test:demo
 *
 * It exercises the same code path the deployed demo uses, with a tiny
 * localStorage shim so no browser or backend is required.
 */

import assert from "node:assert/strict";

const memory = new Map();
globalThis.localStorage = {
  getItem: (key) => (memory.has(key) ? memory.get(key) : null),
  setItem: (key, value) => memory.set(key, String(value)),
  removeItem: (key) => memory.delete(key),
  clear: () => memory.clear(),
};

const demo = await import("../src/demo/demoApi.js");
const demoMode = await import("../src/demo/demoMode.js");
const { DEMO_PASSWORD } = await import("../src/demo/demoContent.js");

const results = [];
const step = async (label, fn) => {
  await fn();
  results.push(label);
  console.log(`  ✓ ${label}`);
};

demo.resetDemo();

await step("seeds published stories with authors", async () => {
  const blogs = await demo.listBlogs();
  assert.ok(blogs.length >= 12, `expected at least 12 published stories, got ${blogs.length}`);
  assert.ok(blogs.every((blog) => blog.status === "published"));
  assert.ok(blogs.every((blog) => blog.User?.name));
  assert.ok(blogs.every((blog) => blog.coverImage?.startsWith("/demo/covers/")));
});

await step("filters by category and search", async () => {
  const react = await demo.listBlogs({ category: "React" });
  assert.ok(react.length >= 1);
  assert.ok(react.every((blog) => blog.category === "React"));
  const search = await demo.listBlogs({ search: "authentication" });
  assert.ok(search.length >= 1);
});

await step("increments views and likes locally", async () => {
  const [first] = await demo.listBlogs();
  const beforeViews = first.views;
  const single = await demo.getBlog(first.slug);
  assert.equal(single.views, beforeViews + 1);
  const liked = await demo.likeBlog(first.slug);
  assert.equal(liked.likes, first.likes + 1);
});

await step("rejects bad credentials", async () => {
  await assert.rejects(
    () => demo.login({ email: "jordan.author@readium.demo", password: "wrong" }),
    /Invalid email or password/
  );
});

await step("signs in as the demo author", async () => {
  const session = await demo.login({
    email: "jordan.author@readium.demo",
    password: DEMO_PASSWORD,
  });
  assert.equal(session.user.role, "author");
  assert.ok(session.token.startsWith("demo."));
  const me = await demo.getCurrentUser();
  assert.equal(me.email, "jordan.author@readium.demo");

  const mine = await demo.listMyBlogs();
  assert.ok(mine.length >= 5, `expected author stories, got ${mine.length}`);
});

await step("creates, edits and deletes a story", async () => {
  const createData = new FormData();
  createData.append("title", "Smoke Test Story");
  createData.append("content", "An automated story.\n\n## Details\n\nIt is written by the smoke test.");
  createData.append("category", "React");
  createData.append("status", "published");
  createData.append("tags", JSON.stringify(["Smoke", "Test"]));

  const created = await demo.createBlog(createData);
  assert.equal(created.status, "published");
  assert.equal(created.User.name, "Jordan Blake");

  const publicList = await demo.listBlogs();
  assert.ok(publicList.some((blog) => blog.id === created.id));

  const updateData = new FormData();
  updateData.append("title", "Smoke Test Story (edited)");
  updateData.append("content", "Updated body with a fresh excerpt.");
  updateData.append("category", "Web Development");
  updateData.append("status", "draft");
  updateData.append("tags", JSON.stringify(["Edited"]));

  const updated = await demo.updateBlog(created.id, updateData);
  assert.equal(updated.title, "Smoke Test Story (edited)");
  assert.equal(updated.status, "draft");

  const publicAfterDraft = await demo.listBlogs();
  assert.ok(!publicAfterDraft.some((blog) => blog.id === created.id));

  await demo.deleteBlog(created.id);
  const mineAfterDelete = await demo.listMyBlogs();
  assert.ok(!mineAfterDelete.some((blog) => blog.id === created.id));
});

await step("registers and signs in a new demo reader", async () => {
  const user = await demo.register({
    name: "Smoke Reader",
    email: "smoke.reader@example.com",
    password: "SmokePass123!",
  });
  assert.equal(user.role, "reader");
  const session = await demo.login({
    email: "smoke.reader@example.com",
    password: "SmokePass123!",
  });
  assert.equal(session.user.userid, user.userid);
});

await step("runs the admin console queries", async () => {
  const session = await demo.login({
    email: "taylor.admin@readium.demo",
    password: DEMO_PASSWORD,
  });
  assert.equal(session.user.role, "admin");

  const stats = await demo.getStats();
  assert.ok(stats.totalUsers >= 4);
  assert.ok(stats.publishedPosts >= 12);
  assert.ok(stats.totalViews > 0);

  const users = await demo.listUsers();
  assert.ok(users.length >= 4);
  assert.ok(users.every((user) => user.passwordHash === undefined));

  const allBlogs = await demo.listAllBlogs();
  assert.ok(allBlogs.some((blog) => blog.status === "draft"));
  assert.ok(allBlogs.some((blog) => blog.status === "scheduled"));
});

await step("persists the demo state in localStorage", async () => {
  const raw = memory.get("readium.demo.v1");
  assert.ok(raw, "expected the demo state key");
  const parsed = JSON.parse(raw);
  assert.ok(parsed.posts.length >= 15);
  assert.ok(parsed.users.length >= 5);
});

await step("classifies which API failures may fall back to demo", async () => {
  assert.equal(demoMode.canFallbackToDemo({ response: { status: 500 } }), true);
  assert.equal(demoMode.canFallbackToDemo({ response: { status: 502 } }), true);
  assert.equal(demoMode.canFallbackToDemo({ code: "ECONNREFUSED" }), true);
  assert.equal(demoMode.canFallbackToDemo({ code: "ECONNABORTED" }), true);
  assert.equal(demoMode.canFallbackToDemo({ response: { status: 401 } }), false);
  assert.equal(demoMode.canFallbackToDemo({ response: { status: 400 } }), false);
  assert.equal(demoMode.canFallbackToDemo({ response: { status: 404 } }), false);
  assert.equal(
    demoMode.canFallbackToDemo(
      { response: { status: 404 } },
      { fallbackOnNotFound: true }
    ),
    true
  );
  assert.equal(demoMode.isDemoActive(), false);
});

console.log(`\nDemo smoke test passed (${results.length} checks).`);
