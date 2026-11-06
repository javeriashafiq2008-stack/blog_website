                        const { Op } = require("sequelize");
const Blog = require("../model/blogmodel.cjs");
const User = require("../model/usermodel.cjs");
const { deleteFromCloudinary } = require("../utils/cloudinaryHelper.cjs");

const slugify = (title) =>
  title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

const uniqueSlug = async (title, excludeId = null) => {
  let base = slugify(title) || "post";
  let slug = base;
  let counter = 1;

  while (true) {
    const where = { slug };
    if (excludeId) where.id = { [Op.ne]: excludeId };
    const existing = await Blog.findOne({ where });
    if (!existing) return slug;
    slug = `${base}-${counter++}`;
  }
};

const excerptFromContent = (content, limit = 200) => {
  if (!content) return "";
  const text = content.replace(/\s+/g, " ").trim();
  return text.length > limit ? `${text.slice(0, limit).trim()}…` : text;
};

const blogInclude = {
  model: User,
  attributes: ["userid", "name", "email", "role", "profileImage"],
};

const canManageBlog = (user, blog) =>
  user.role === "admin" || blog.userid === user.userid;

const isAuthorRole = (role) => role === "author" || role === "admin";

const getBlogs = async (req, res) => {
  try {
    const where = { status: "published" };

    if (req.query.category && req.query.category !== "All") {
      where.category = req.query.category;
    }

    if (req.query.featured === "true") {
      where.featured = true;
    }

    if (req.query.authorId) {
      where.userid = req.query.authorId;
    }

    if (req.query.search) {
      const s = `%${req.query.search.trim()}%`;
      where[Op.or] = [
        { title: { [Op.like]: s } },
        { content: { [Op.like]: s } },
        { excerpt: { [Op.like]: s } },
      ];
    }

    const blogs = await Blog.findAll({
      where,
      include: [blogInclude],
      order: [
        ["featured", "DESC"],
        ["publishedAt", "DESC"],
        ["createdAt", "DESC"],
      ],
    });

    return res.status(200).json({ message: "Blogs fetched", data: blogs });
  } catch (error) {
    console.error("getBlogs error:", error);
    return res.status(500).json({ message: "Failed to fetch blogs", error: error.message });
  }
};

const getMyBlogs = async (req, res) => {
  try {
    if (!isAuthorRole(req.user.role)) {
      return res.status(403).json({ message: "Only authors can access this dashboard" });
    }

    const blogs = await Blog.findAll({
      where: { userid: req.user.userid },
      include: [blogInclude],
      order: [["updatedAt", "DESC"]],
    });

    return res.status(200).json({ message: "Your blogs fetched", data: blogs });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch your blogs", error: error.message });
  }
};

const getAllBlogsAdmin = async (req, res) => {
  try {
    const blogs = await Blog.findAll({
      include: [blogInclude],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({ message: "All blogs fetched", data: blogs });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch blogs", error: error.message });
  }
};

const getBlog = async (req, res) => {
  try {
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(req.params.id);
    const blog = isUUID
      ? await Blog.findByPk(req.params.id, { include: [blogInclude] })
      : await Blog.findOne({ where: { slug: req.params.id }, include: [blogInclude] });

    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    const isOwner = req.user && blog.userid === req.user.userid;
    const isAdmin = req.user?.role === "admin";

    if (blog.status !== "published" && !isOwner && !isAdmin) {
      return res.status(404).json({ message: "Blog not found" });
    }

    if (blog.status === "published") {
      await blog.increment("views", { by: 1 });
      blog.views += 1;
    }

    return res.status(200).json({ message: "Blog fetched", data: blog });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch blog", error: error.message });
  }
};

const likeBlog = async (req, res) => {
  try {
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(req.params.id);
    const blog = isUUID
      ? await Blog.findByPk(req.params.id)
      : await Blog.findOne({ where: { slug: req.params.id } });

    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    await blog.increment("likes", { by: 1 });
    await blog.reload();

    return res.status(200).json({ message: "Blog liked", data: { id: blog.id, likes: blog.likes } });
  } catch (error) {
    return res.status(500).json({ message: "Failed to like blog", error: error.message });
  }
};

const createBlog = async (req, res) => {
  try {
    if (!isAuthorRole(req.user.role)) {
      return res.status(403).json({ message: "Only authors can create posts" });
    }

    const { title, content, status, category, tags, featured, scheduledAt } = req.body;

    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({ message: "Title and content are required" });
    }

    const allowedStatuses = ["published", "draft", "scheduled"];
    const postStatus = allowedStatuses.includes(status) ? status : "published";

    if (postStatus === "scheduled" && !scheduledAt) {
      return res.status(400).json({ message: "Scheduled posts require a publish date" });
    }

    let parsedTags = [];
    if (tags) {
      try {
        parsedTags = typeof tags === "string" ? JSON.parse(tags) : tags;
      } catch {
        parsedTags = String(tags).split(",").map((t) => t.trim()).filter(Boolean);
      }
    }

    const slug = await uniqueSlug(title.trim());
    const now = new Date();

    const blog = await Blog.create({
      title: title.trim(),
      content: content.trim(),
      excerpt: excerptFromContent(content),
      slug,
      coverImage: req.file?.path || null,
      userid: req.user.userid,
      status: postStatus,
      category: category?.trim() || "General",
      tags: parsedTags,
      featured: featured === "true" || featured === true,
      publishedAt: postStatus === "published" ? now : null,
      scheduledAt: postStatus === "scheduled" ? new Date(scheduledAt) : null,
    });

    const created = await Blog.findByPk(blog.id, { include: [blogInclude] });
    return res.status(201).json({ message: "Blog created", data: created });
  } catch (error) {
    console.error("createBlog error:", error);
    return res.status(500).json({ message: "Failed to create blog", error: error.message });
  }
};

const updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findByPk(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    if (!canManageBlog(req.user, blog)) {
      return res.status(403).json({ message: "You can only edit your own posts" });
    }

    const { title, content, status, category, tags, featured, scheduledAt } = req.body;
    const updates = {};

    if (title?.trim()) {
      updates.title = title.trim();
      updates.slug = await uniqueSlug(title.trim(), blog.id);
    }

    if (content?.trim()) {
      updates.content = content.trim();
      updates.excerpt = excerptFromContent(content);
    }

    if (status) {
      const allowedStatuses = ["published", "draft", "scheduled"];
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      updates.status = status;
      if (status === "published" && !blog.publishedAt) {
        updates.publishedAt = new Date();
      }
      if (status === "scheduled") {
        if (!scheduledAt) {
          return res.status(400).json({ message: "Scheduled posts require a publish date" });
        }
        updates.scheduledAt = new Date(scheduledAt);
      }
    }

    if (category !== undefined) updates.category = category?.trim() || "General";

    if (tags !== undefined) {
      try {
        updates.tags = typeof tags === "string" ? JSON.parse(tags) : tags;
      } catch {
        updates.tags = String(tags).split(",").map((t) => t.trim()).filter(Boolean);
      }
    }

    if (featured !== undefined) {
      updates.featured = featured === "true" || featured === true;
    }

    if (req.file?.path) {
      if (blog.coverImage?.includes("cloudinary.com")) {
        await deleteFromCloudinary(blog.coverImage);
      }
      updates.coverImage = req.file.path;
    }

    await blog.update(updates);
    const updated = await Blog.findByPk(blog.id, { include: [blogInclude] });

    return res.status(200).json({ message: "Blog updated", data: updated });
  } catch (error) {
    console.error("updateBlog error:", error);
    return res.status(500).json({ message: "Failed to update blog", error: error.message });
  }
};

const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findByPk(req.params.id);

    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    if (!canManageBlog(req.user, blog)) {
      return res.status(403).json({ message: "You can only delete your own posts" });
    }

    if (blog.coverImage?.includes("cloudinary.com")) {
      await deleteFromCloudinary(blog.coverImage);
    }

    await blog.destroy();
    return res.status(200).json({ message: "Blog deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete blog", error: error.message });
  }
};

const getStats = async (req, res) => {
  try {
    const [totalUsers, totalAuthors, totalPosts, publishedPosts, draftPosts, totalViews] =
      await Promise.all([
        User.count(),
        User.count({ where: { role: "author" } }),
        Blog.count(),
        Blog.count({ where: { status: "published" } }),
        Blog.count({ where: { status: "draft" } }),
        Blog.sum("views") || 0,
      ]);

    return res.status(200).json({
      message: "Stats fetched",
      data: {
        totalUsers,
        totalAuthors,
        totalPosts,
        publishedPosts,
        draftPosts,
        totalViews: totalViews || 0,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch stats", error: error.message });
  }
};

module.exports = {
  getBlogs,
  getMyBlogs,
  getAllBlogsAdmin,
  getBlog,
  likeBlog,
  createBlog,
  updateBlog,
  deleteBlog,
  getStats,
};
