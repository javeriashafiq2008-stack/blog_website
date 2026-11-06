const express = require("express");
const authentication = require("../middleware/authenticationmiddleware.cjs");
const optionalAuth = require("../middleware/optionalAuthMiddleware.cjs");
const authorization = require("../middleware/authorizationmiddleware.cjs");
const { uploadSingle } = require("../middleware/uploadMiddleware.cjs");
const {
  getBlogs,
  getMyBlogs,
  getAllBlogsAdmin,
  getBlog,
  likeBlog,
  createBlog,
  updateBlog,
  deleteBlog,
  getStats,
} = require("../Controllers/blogController.cjs");

const BlogRouter = express.Router();

BlogRouter.get("/stats", authentication, authorization(["admin"]), getStats);
BlogRouter.get("/admin/all", authentication, authorization(["admin"]), getAllBlogsAdmin);
BlogRouter.get("/mine", authentication, authorization(["author", "admin"]), getMyBlogs);
BlogRouter.get("/", getBlogs);
BlogRouter.get("/:id", optionalAuth, getBlog);
BlogRouter.post("/:id/like", likeBlog);

BlogRouter.post(
  "/",
  authentication,
  authorization(["author", "admin"]),
  uploadSingle("coverImage"),
  createBlog
);

BlogRouter.patch(
  "/:id",
  authentication,
  authorization(["author", "admin"]),
  uploadSingle("coverImage"),
  updateBlog
);

BlogRouter.delete(
  "/:id",
  authentication,
  authorization(["author", "admin"]),
  deleteBlog
);

module.exports = BlogRouter;
