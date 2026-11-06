/**
 * A tiny in-browser replica of the Readium Express API.
 *
 * Every call returns a Promise and throws Error objects with an HTTP-ish
 * `status`, so the service layer and Redux thunks can treat demo and real
 * requests the same way.
 */

import { DEMO_PASSWORD, coverForCategory } from "./demoContent.js";
import {
  attachAuthor,
  excerptFrom,
  findUserByEmail,
  findUserById,
  hashPassword,
  publicUser,
  readDemoState,
  resetDemoState,
  uniqueSlug,
  writeDemoState,
} from "./demoDb.js";

const requestDelay = 45;
let readyPromise = null;
let memoryToken = null;

const wait = (ms = requestDelay) => new Promise((resolve) => setTimeout(resolve, ms));

const fail = (status, message) => {
  const error = new Error(message);
  error.status = status;
  throw error;
};

const clone = (value) => JSON.parse(JSON.stringify(value));

function tokenStorage() {
  try {
    return globalThis.localStorage || null;
  } catch {
    return null;
  }
}

export function getDemoToken() {
  const storage = tokenStorage();
  if (storage) {
    try {
      return storage.getItem("token");
    } catch {
      return memoryToken;
    }
  }
  return memoryToken;
}

export function setDemoToken(token) {
  const storage = tokenStorage();
  if (storage) {
    try {
      storage.setItem("token", token);
      return;
    } catch {
      // Fall through to the in-memory token.
    }
  }
  memoryToken = token;
}

export function clearDemoToken() {
  memoryToken = null;
  const storage = tokenStorage();
  if (storage) {
    try {
      storage.removeItem("token");
    } catch {
      // Ignore blocked storage.
    }
  }
}

const createToken = (userId) =>
  `demo.${userId}.${Date.now().toString(36)}.${Math.random().toString(36).slice(2, 8)}`;

const roleOf = (user) => (user?.role === "user" ? "reader" : user?.role);

function initialize() {
  const state = readDemoState();
  return (async () => {
    let changed = false;
    await Promise.all(
      state.users.map(async (user) => {
        if (!user.passwordHash) {
          user.passwordHash = await hashPassword(DEMO_PASSWORD);
          changed = true;
        }
      })
    );
    if (changed) writeDemoState(state);
    return state;
  })();
}

export function ensureDemoReady() {
  if (!readyPromise) readyPromise = initialize();
  return readyPromise;
}

function currentUser(state, allowedRoles = null) {
  const token = getDemoToken();
  if (!token) fail(401, "Please sign in to continue.");
  if (!token.startsWith("demo.")) {
    fail(
      401,
      "This session belongs to a real backend. Sign in again to use demo mode."
    );
  }

  const userId = token.split(".")[1];
  const user = findUserById(state, userId);
  if (!user) fail(401, "Your demo session has expired. Please sign in again.");

  if (allowedRoles && !allowedRoles.includes(roleOf(user))) {
    fail(403, "Unauthorized role request.");
  }
  return user;
}

function optionalUser(state) {
  try {
    return currentUser(state);
  } catch {
    return null;
  }
}

const canManage = (user, post) =>
  Boolean(user) && (roleOf(user) === "admin" || post.userid === user.userid);

function findPost(state, idOrSlug) {
  const key = String(idOrSlug || "");
  return (
    state.posts.find((post) => post.id === key) ||
    state.posts.find((post) => post.slug === key) ||
    null
  );
}

function field(formData, key) {
  const value = formData?.get?.(key);
  if (value == null) return null;
  if (typeof value === "string") return value;
  return null;
}

function parseTags(value) {
  if (Array.isArray(value)) return value.map((tag) => String(tag).trim()).filter(Boolean);
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.map((tag) => String(tag).trim()).filter(Boolean);
  } catch {
    // Fall back to comma separated input.
  }
  return String(value)
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function parseDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read that image file."));
    reader.readAsDataURL(file);
  });
}

function loadImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not decode that image."));
    image.src = dataUrl;
  });
}

async function compressImage(file, maxWidth = 1280) {
  if (!file || typeof FileReader === "undefined") return null;
  if (file.size > 12 * 1024 * 1024) {
    fail(400, "That image is larger than 12 MB. Please choose a smaller file.");
  }

  const raw = await readAsDataUrl(file);
  if (typeof document === "undefined" || typeof Image === "undefined") return raw;

  try {
    const image = await loadImage(raw);
    const scale = Math.min(1, maxWidth / image.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.78);
  } catch {
    return raw;
  }
}

const isUploadedFile = (value) =>
  value &&
  typeof value === "object" &&
  typeof value.size === "number" &&
  typeof value.type === "string";

async function resolveCover(formData, category, fallback) {
  const file = formData?.get?.("coverImage");
  if (isUploadedFile(file)) {
    const dataUrl = await compressImage(file);
    if (dataUrl) return dataUrl;
  }
  return fallback ?? coverForCategory(category);
}

function sortPublished(posts) {
  return [...posts].sort((a, b) => {
    if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
    const aTime = new Date(a.publishedAt || a.createdAt).getTime();
    const bTime = new Date(b.publishedAt || b.createdAt).getTime();
    return bTime - aTime;
  });
}

// ---------------------------------------------------------------- public API

export async function listBlogs(params = {}) {
  await ensureDemoReady();
  await wait();
  const state = readDemoState();
  const category = params.category && params.category !== "All" ? params.category : null;
  const search = params.search ? String(params.search).trim().toLowerCase() : "";
  const featured = params.featured === true || params.featured === "true";
  const authorId = params.authorId || null;

  const posts = state.posts.filter((post) => {
    if (post.status !== "published") return false;
    if (category && String(post.category).toLowerCase() !== category.toLowerCase()) return false;
    if (featured && !post.featured) return false;
    if (authorId && post.userid !== authorId) return false;
    if (search) {
      const author = findUserById(state, post.userid);
      const haystack = [
        post.title,
        post.content,
        post.excerpt,
        post.category,
        ...(post.tags || []),
        author?.name,
        author?.email,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });

  return clone(sortPublished(posts).map((post) => attachAuthor(state, post)));
}

export async function getBlog(idOrSlug) {
  await ensureDemoReady();
  await wait();
  const state = readDemoState();
  const post = findPost(state, idOrSlug);
  if (!post) fail(404, "Blog not found");

  const viewer = optionalUser(state);
  if (post.status !== "published" && !canManage(viewer, post)) {
    fail(404, "Blog not found");
  }

  if (post.status === "published") {
    post.views = (post.views || 0) + 1;
    writeDemoState(state);
  }

  return clone(attachAuthor(state, post));
}

export async function likeBlog(idOrSlug) {
  await ensureDemoReady();
  await wait();
  const state = readDemoState();
  const post = findPost(state, idOrSlug);
  if (!post) fail(404, "Blog not found");
  if (post.status !== "published") fail(404, "Blog not found");

  post.likes = (post.likes || 0) + 1;
  post.updatedAt = new Date().toISOString();
  writeDemoState(state);
  return { id: post.id, likes: post.likes };
}

export async function listMyBlogs() {
  await ensureDemoReady();
  await wait();
  const state = readDemoState();
  const user = currentUser(state, ["author", "admin"]);
  const mine = state.posts
    .filter((post) => post.userid === user.userid)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  return clone(mine.map((post) => attachAuthor(state, post)));
}

export async function createBlog(formData) {
  await ensureDemoReady();
  await wait(90);
  const state = readDemoState();
  const user = currentUser(state, ["author", "admin"]);

  const title = String(field(formData, "title") || "").trim();
  const content = String(field(formData, "content") || "").trim();
  if (!title || !content) fail(400, "Title and content are required");

  const rawStatus = field(formData, "status") || "published";
  const status = ["published", "draft", "scheduled"].includes(rawStatus)
    ? rawStatus
    : "published";

  const scheduledAt = parseDate(field(formData, "scheduledAt"));
  if (status === "scheduled" && !scheduledAt) {
    fail(400, "Scheduled posts require a publish date");
  }

  const category = String(field(formData, "category") || "General").trim() || "General";
  const tags = parseTags(field(formData, "tags"));
  const now = new Date().toISOString();
  const slug = uniqueSlug(title, state.posts);
  const coverImage = await resolveCover(formData, category);

  const post = {
    id: `demo-${slug}`,
    title,
    slug,
    excerpt: excerptFrom(content),
    content,
    coverImage,
    category,
    tags,
    status,
    featured: field(formData, "featured") === "true",
    views: 0,
    likes: 0,
    publishedAt: status === "published" ? now : null,
    scheduledAt: status === "scheduled" ? scheduledAt.toISOString() : null,
    createdAt: now,
    updatedAt: now,
    userid: user.userid,
  };

  state.posts.push(post);
  writeDemoState(state);
  return clone(attachAuthor(state, post));
}

export async function updateBlog(id, formData) {
  await ensureDemoReady();
  await wait(90);
  const state = readDemoState();
  const user = currentUser(state, ["author", "admin"]);
  const post = findPost(state, id);
  if (!post) fail(404, "Blog not found");
  if (!canManage(user, post)) fail(403, "You can only edit your own posts");

  const title = field(formData, "title");
  if (title && title.trim()) {
    post.title = title.trim();
    post.slug = uniqueSlug(post.title, state.posts, post.id);
  }

  const content = field(formData, "content");
  if (content && content.trim()) {
    post.content = content.trim();
    post.excerpt = excerptFrom(post.content);
  }

  const status = field(formData, "status");
  if (status) {
    if (!["published", "draft", "scheduled"].includes(status)) {
      fail(400, "Invalid status");
    }
    post.status = status;
    if (status === "published" && !post.publishedAt) {
      post.publishedAt = new Date().toISOString();
    }
    if (status === "scheduled") {
      const scheduledAt = parseDate(field(formData, "scheduledAt"));
      if (!scheduledAt) fail(400, "Scheduled posts require a publish date");
      post.scheduledAt = scheduledAt.toISOString();
    }
    if (status !== "scheduled") post.scheduledAt = null;
  }

  const category = field(formData, "category");
  if (category !== null) post.category = category.trim() || "General";

  const tags = field(formData, "tags");
  if (tags !== null) post.tags = parseTags(tags);

  const featured = field(formData, "featured");
  if (featured !== null) post.featured = featured === "true";

  const file = formData?.get?.("coverImage");
  if (isUploadedFile(file)) {
    const dataUrl = await compressImage(file);
    if (dataUrl) post.coverImage = dataUrl;
  }

  post.updatedAt = new Date().toISOString();
  writeDemoState(state);
  return clone(attachAuthor(state, post));
}

export async function deleteBlog(id) {
  await ensureDemoReady();
  await wait(70);
  const state = readDemoState();
  const user = currentUser(state, ["author", "admin"]);
  const post = findPost(state, id);
  if (!post) fail(404, "Blog not found");
  if (!canManage(user, post)) fail(403, "You can only delete your own posts");

  state.posts = state.posts.filter((item) => item.id !== post.id);
  writeDemoState(state);
  return { message: "Blog deleted" };
}

export async function login({ email, password } = {}) {
  await ensureDemoReady();
  await wait(120);
  const state = readDemoState();
  if (!email || !password) fail(400, "Email and password are required");

  const user = findUserByEmail(state, email);
  if (!user || !user.passwordHash) fail(401, "Invalid email or password");

  const candidate = await hashPassword(password);
  if (candidate !== user.passwordHash) fail(401, "Invalid email or password");

  const token = createToken(user.userid);
  setDemoToken(token);
  return { token, user: clone(publicUser(user)) };
}

export async function register({ name, email, password } = {}) {
  await ensureDemoReady();
  await wait(120);
  const state = readDemoState();

  const cleanName = String(name || "").trim();
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!cleanName || !cleanEmail || !password) {
    fail(400, "Name, email, and password are required");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    fail(400, "Invalid email address");
  }
  if (String(password).length < 6) {
    fail(400, "Password must be at least 6 characters");
  }
  if (findUserByEmail(state, cleanEmail)) fail(409, "Email already registered");

  const user = {
    userid: `demo-user-${Date.now().toString(36)}`,
    name: cleanName,
    email: cleanEmail,
    role: "reader",
    profileImage: null,
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  };

  state.users.push(user);
  writeDemoState(state);
  return clone(publicUser(user));
}

export async function getCurrentUser() {
  await ensureDemoReady();
  await wait(40);
  const state = readDemoState();
  const user = currentUser(state);
  return clone(publicUser(user));
}

export async function updateProfile({ name, email } = {}) {
  await ensureDemoReady();
  await wait(90);
  const state = readDemoState();
  const user = currentUser(state);

  if (name && String(name).trim()) user.name = String(name).trim();
  if (email) {
    const cleanEmail = String(email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      fail(400, "Invalid email address");
    }
    const duplicate = findUserByEmail(state, cleanEmail);
    if (duplicate && duplicate.userid !== user.userid) {
      fail(409, "Email already in use");
    }
    user.email = cleanEmail;
  }

  writeDemoState(state);
  return clone(publicUser(user));
}

export async function uploadProfileImage(formData) {
  await ensureDemoReady();
  await wait(90);
  const state = readDemoState();
  const user = currentUser(state);
  const file = formData?.get?.("image");
  if (!isUploadedFile(file)) fail(400, "No image uploaded");

  const dataUrl = await compressImage(file, 420);
  if (!dataUrl) fail(400, "Could not process that image");

  user.profileImage = dataUrl;
  writeDemoState(state);
  return clone(publicUser(user));
}

export async function listUsers() {
  await ensureDemoReady();
  await wait(80);
  const state = readDemoState();
  currentUser(state, ["admin"]);
  return clone(
    [...state.users]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(publicUser)
  );
}

export async function updateUserRole(id, role) {
  await ensureDemoReady();
  await wait(80);
  const state = readDemoState();
  const admin = currentUser(state, ["admin"]);

  if (!["reader", "author", "admin"].includes(role)) fail(400, "Invalid role");
  const user = findUserById(state, id);
  if (!user) fail(404, "User not found");
  if (user.userid === admin.userid && role !== "admin") {
    fail(400, "You cannot remove your own admin role in demo mode");
  }

  user.role = role;
  writeDemoState(state);
  return clone(publicUser(user));
}

export async function deleteUser(id) {
  await ensureDemoReady();
  await wait(80);
  const state = readDemoState();
  const admin = currentUser(state, ["admin"]);
  if (id === admin.userid) fail(400, "You cannot delete your own account");

  const user = findUserById(state, id);
  if (!user) fail(404, "User not found");

  state.users = state.users.filter((item) => item.userid !== id);
  state.posts = state.posts.filter((post) => post.userid !== id);
  writeDemoState(state);
  return { message: "User deleted" };
}

export async function getStats() {
  await ensureDemoReady();
  await wait(70);
  const state = readDemoState();
  currentUser(state, ["admin"]);

  const published = state.posts.filter((post) => post.status === "published");
  return {
    totalUsers: state.users.length,
    totalAuthors: state.users.filter((user) => user.role === "author").length,
    totalPosts: state.posts.length,
    publishedPosts: published.length,
    draftPosts: state.posts.filter((post) => post.status === "draft").length,
    totalViews: state.posts.reduce((sum, post) => sum + (post.views || 0), 0),
  };
}

export async function listAllBlogs() {
  await ensureDemoReady();
  await wait(80);
  const state = readDemoState();
  currentUser(state, ["admin"]);
  return clone(
    [...state.posts]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((post) => attachAuthor(state, post))
  );
}

export function resetDemo() {
  readyPromise = null;
  const state = resetDemoState();
  return state;
}

export const demoApi = {
  listBlogs,
  getBlog,
  likeBlog,
  listMyBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
  login,
  register,
  getCurrentUser,
  updateProfile,
  uploadProfileImage,
  listUsers,
  updateUserRole,
  deleteUser,
  getStats,
  listAllBlogs,
  resetDemo,
  clearDemoToken,
};
