/**
 * Browser-side persistence for demo mode.
 *
 * The demo is intentionally self-contained: sample stories live in
 * localStorage so reviewers can create, edit, like, and delete content without
 * running MySQL/Express. This is fixture data, not a security boundary — the
 * demo password is published in the UI and every account is fictional.
 */

import {
  DEMO_PASSWORD,
  DEMO_POSTS,
  DEMO_USERS,
  coverForCategory,
} from "./demoContent.js";

export const DEMO_STATE_KEY = "readium.demo.v1";
export const DEMO_STATE_VERSION = 1;

const DAY = 24 * 60 * 60 * 1000;

let cachedState = null;
let memoryState = null;
let storageChecked = false;
let storageRef = null;

function resolveStorage() {
  if (storageChecked) return storageRef;
  storageChecked = true;
  try {
    const candidate = globalThis.localStorage;
    if (!candidate) return (storageRef = null);
    const probe = "__readium_storage_probe__";
    candidate.setItem(probe, "1");
    candidate.removeItem(probe);
    storageRef = candidate;
  } catch {
    storageRef = null;
  }
  return storageRef;
}

export const slugify = (title) =>
  String(title || "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const excerptFrom = (content, limit = 200) => {
  if (!content) return "";
  const flat = String(content)
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
  return flat.length > limit ? `${flat.slice(0, limit).trim()}…` : flat;
};

const isoAgo = (days) => new Date(Date.now() - Math.max(0, days) * DAY).toISOString();
const isoIn = (days) => new Date(Date.now() + Math.max(0, days) * DAY).toISOString();

function buildSeedState() {
  const users = DEMO_USERS.map((user, index) => ({
    ...user,
    passwordHash: null,
    createdAt: isoAgo(220 - index * 18),
  }));

  const usedSlugs = new Set();

  const posts = DEMO_POSTS.map((post, index) => {
    const author = users.find((u) => u.email === post.author) || users[1];
    const baseSlug = slugify(post.title) || `story-${index + 1}`;
    let slug = baseSlug;
    let counter = 2;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${counter++}`;
    }
    usedSlugs.add(slug);

    const createdAt = isoAgo(post.daysAgo ?? index + 1);

    return {
      id: `demo-${slug}`,
      title: post.title,
      slug,
      excerpt: excerptFrom(post.content),
      content: post.content,
      coverImage: coverForCategory(post.category),
      category: post.category,
      tags: Array.isArray(post.tags) ? post.tags : [],
      status: post.status || "published",
      featured: Boolean(post.featured),
      views: post.views || 0,
      likes: post.views ? Math.floor(post.views * 0.11) + 7 : 0,
      publishedAt: post.status === "published" ? createdAt : null,
      scheduledAt:
        post.status === "scheduled" ? isoIn(post.scheduledInDays ?? 7) : null,
      createdAt,
      updatedAt: createdAt,
      userid: author.userid,
    };
  });

  return {
    version: DEMO_STATE_VERSION,
    seededAt: new Date().toISOString(),
    users,
    posts,
  };
}

function isValidState(value) {
  return (
    value &&
    value.version === DEMO_STATE_VERSION &&
    Array.isArray(value.users) &&
    Array.isArray(value.posts) &&
    value.users.length > 0
  );
}

export function readDemoState() {
  if (cachedState) return cachedState;
  if (memoryState) return memoryState;

  const storage = resolveStorage();
  if (storage) {
    try {
      const raw = storage.getItem(DEMO_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (isValidState(parsed)) {
          cachedState = parsed;
          return cachedState;
        }
      }
    } catch {
      // Corrupted or blocked storage falls through to a fresh seed.
    }
  }

  cachedState = buildSeedState();
  persist(cachedState);
  return cachedState;
}

function persist(state) {
  const storage = resolveStorage();
  if (!storage) {
    memoryState = state;
    return;
  }
  try {
    storage.setItem(DEMO_STATE_KEY, JSON.stringify(state));
  } catch {
    // Quota exceeded (large uploaded image) — keep working for this session.
    memoryState = state;
  }
}

export function writeDemoState(state) {
  cachedState = state;
  memoryState = null;
  persist(state);
  return state;
}

export function resetDemoState() {
  const storage = resolveStorage();
  if (storage) {
    try {
      storage.removeItem(DEMO_STATE_KEY);
    } catch {
      // Ignore blocked storage; the cache reset below still reseeds.
    }
  }
  cachedState = null;
  memoryState = null;
  storageChecked = true;
  return readDemoState();
}

export function uniqueSlug(title, posts, excludeId = null) {
  const base = slugify(title) || "story";
  let slug = base;
  let counter = 2;
  const taken = new Set(
    posts.filter((post) => post.id !== excludeId).map((post) => post.slug)
  );
  while (taken.has(slug)) {
    slug = `${base}-${counter++}`;
  }
  return slug;
}

export function publicUser(user) {
  if (!user) return null;
  const { passwordHash: _passwordHash, ...safe } = user;
  return safe;
}

export function findUserByEmail(state, email) {
  const normalized = String(email || "").trim().toLowerCase();
  return state.users.find((user) => user.email.toLowerCase() === normalized) || null;
}

export function findUserById(state, userId) {
  return state.users.find((user) => user.userid === userId) || null;
}

export function attachAuthor(state, post) {
  const author = findUserById(state, post.userid);
  return {
    ...post,
    tags: Array.isArray(post.tags) ? [...post.tags] : [],
    User: author
      ? {
          userid: author.userid,
          name: author.name,
          email: author.email,
          role: author.role,
          profileImage: author.profileImage || null,
        }
      : null,
  };
}

export async function hashPassword(password) {
  const value = `readium-demo::${DEMO_PASSWORD}::${password}`;
  const bytes = new TextEncoder().encode(value);
  if (globalThis.crypto?.subtle) {
    const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  }
  // Extremely small, non-cryptographic fallback for exotic environments.
  let hash = 2166136261;
  for (const byte of bytes) {
    hash ^= byte;
    hash = Math.imul(hash, 16777619);
  }
  return `fnv1a-${(hash >>> 0).toString(16)}`;
}

export const DEMO_PASSWORD_VALUE = DEMO_PASSWORD;
