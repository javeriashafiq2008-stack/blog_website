import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Typography,
  Button,
  Alert,
  Avatar,
  Fade,
  Grow,
  IconButton,
  Tooltip,
  Chip,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Stack,
  Paper,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import LinkIcon from "@mui/icons-material/Link";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { getBlog, deleteBlog, likeBlog } from "./Features/blogSlice";
import PageLoader from "./UI/PageLoader";
import { getImageUrl, getUserId, DEFAULT_IMAGE } from "../utils/imageUtils";

const FALLBACK_IMAGE = DEFAULT_IMAGE;

function MarkdownContent({ content }) {
  if (!content) return null;

  const paragraphs = content.split(/\n\s*\n/);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
      {paragraphs.map((para, idx) => {
        const trimmed = para.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith("## ")) {
          return (
            <Typography
              key={idx}
              variant="h5"
              sx={{
                fontWeight: 800,
                color: "text.primary",
                letterSpacing: "-0.02em",
                mt: idx > 0 ? 3 : 1,
                mb: 0.5,
                fontSize: { xs: "1.3rem", sm: "1.5rem" },
              }}
            >
              {trimmed.replace(/^##\s+/, "")}
            </Typography>
          );
        }

        if (trimmed.startsWith("### ")) {
          return (
            <Typography
              key={idx}
              variant="h6"
              sx={{
                fontWeight: 700,
                color: "text.primary",
                letterSpacing: "-0.01em",
                mt: 2,
                mb: 0.5,
                fontSize: "1.15rem",
              }}
            >
              {trimmed.replace(/^###\s+/, "")}
            </Typography>
          );
        }

        const lines = trimmed.split("\n");
        const isNumberedList = lines.every((l) => /^\d+\.\s+/.test(l.trim()));
        const isBulletList = lines.every((l) => /^[-*]\s+/.test(l.trim()));

        if (isNumberedList || isBulletList) {
          return (
            <Box
              component={isNumberedList ? "ol" : "ul"}
              key={idx}
              sx={{
                pl: 3,
                my: 0.5,
                "& li": {
                  fontSize: "1.05rem",
                  lineHeight: 1.8,
                  color: "#2a2a2a",
                  mb: 1,
                },
              }}
            >
              {lines.map((line, lIdx) => (
                <li key={lIdx}>
                  {line.replace(/^\d+\.\s+|^[-*]\s+/, "")}
                </li>
              ))}
            </Box>
          );
        }

        // Standard paragraph
        return (
          <Typography
            key={idx}
            variant="body1"
            sx={{
              lineHeight: 1.9,
              color: "#242424",
              fontSize: "1.05rem",
              letterSpacing: "-0.003em",
              ...(idx === 0
                ? {
                    "&::first-letter": {
                      float: "left",
                      fontFamily: "Georgia, 'Times New Roman', serif",
                      fontSize: "3.4rem",
                      fontWeight: 800,
                      lineHeight: 0.85,
                      pr: 1.2,
                      pt: 0.4,
                      color: "primary.main",
                    },
                  }
                : {}),
            }}
          >
            {trimmed}
          </Typography>
        );
      })}
    </Box>
  );
}

function Singleblog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const blog = useSelector((state) => state.blog.blog);
  const loading = useSelector((state) => state.blog.loading);
  const error = useSelector((state) => state.blog.error);
  const currentUser = useSelector((state) => state.authentication.authentication.user);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    dispatch(getBlog(id));
  }, [dispatch, id]);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0);
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLike = async () => {
    if (liked) return;
    setLiked(true);
    try {
      await dispatch(likeBlog(id)).unwrap();
    } catch {
      // Revert if error
      setLiked(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setDeleteLoading(true);
    try {
      await dispatch(deleteBlog(id)).unwrap();
      navigate("/");
    } catch (err) {
      console.error("Failed to delete the blog:", err);
    } finally {
      setDeleteLoading(false);
      setDeleteDialogOpen(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-PK", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getReadTime = (content) => {
    if (!content) return "1 min read";
    const words = content.trim().split(/\s+/).length;
    return `${Math.max(1, Math.ceil(words / 200))} min read`;
  };

  const getAuthorName = (user) => {
    return user?.name || user?.email?.split("@")[0] || "Unknown Author";
  };

  if (loading) {
    return <PageLoader message="Loading story..." />;
  }

  if (error) {
    return (
      <Box sx={{ minHeight: "100vh", bgcolor: "background.default", pt: 10, px: 2 }}>
        <Box sx={{ maxWidth: 720, mx: "auto", textAlign: "center" }}>
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {typeof error === "string" ? error : "Failed to load blog"}
          </Alert>
          <Button
            onClick={() => navigate("/")}
            sx={{ borderRadius: 2, fontWeight: 700 }}
            variant="outlined"
          >
            Back to Home
          </Button>
        </Box>
      </Box>
    );
  }

  if (!blog) {
    return (
      <Box sx={{ minHeight: "100vh", bgcolor: "background.default", pt: 10, px: 2 }}>
        <Box sx={{ maxWidth: 720, mx: "auto", textAlign: "center" }}>
          <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 600, mb: 2 }}>
            Story not found or publication is private.
          </Typography>
          <Button
            onClick={() => navigate("/")}
            sx={{ borderRadius: 2, fontWeight: 700 }}
            variant="outlined"
          >
            Back to Home
          </Button>
        </Box>
      </Box>
    );
  }

  const currentUserId = getUserId(currentUser);
  const isOwner = currentUserId && blog.userid === currentUserId;
  const isAdmin = currentUser?.role === "admin";
  const canManage = isOwner || isAdmin;

  const imageUrl = getImageUrl(blog.coverImage, FALLBACK_IMAGE);

  const tagsList = Array.isArray(blog.tags)
    ? blog.tags
    : typeof blog.tags === "string"
    ? blog.tags.split(",").map((t) => t.trim()).filter(Boolean)
    : [];

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      {/* Reading progress bar */}
      <Box
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          height: "3px",
          width: `${scrollProgress}%`,
          bgcolor: "primary.main",
          zIndex: 1300,
          transition: "width 0.1s linear",
        }}
      />

      {/* Floating Back Button */}
      <Fade in timeout={400}>
        <Button
          onClick={() => navigate("/")}
          variant="text"
          startIcon={<ArrowBackIcon sx={{ fontSize: 18 }} />}
          sx={{
            position: "fixed",
            top: 20,
            left: { xs: 16, md: 28 },
            zIndex: 1200,
            bgcolor: "rgba(255,255,255,0.92)",
            backdropFilter: "blur(8px)",
            color: "text.primary",
            fontWeight: 700,
            borderRadius: 5,
            px: 2,
            boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
            transition: "all 0.2s ease",
            "&:hover": {
              bgcolor: "white",
              transform: "translateX(-3px)",
              boxShadow: "0 6px 20px rgba(0,0,0,0.16)",
            },
          }}
        >
          Back
        </Button>
      </Fade>

      {/* Full-Bleed Hero Image */}
      <Grow in timeout={500}>
        <Box
          sx={{
            position: "relative",
            width: "100%",
            height: { xs: 340, sm: 460, md: 540 },
            overflow: "hidden",
          }}
        >
          <Box
            component="img"
            src={imageUrl}
            alt={blog.title}
            onError={(e) => {
              e.target.src = FALLBACK_IMAGE;
            }}
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.55) 60%, rgba(0,0,0,0.85) 100%)",
            }}
          />
          <Box
            sx={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              px: { xs: 3, sm: 5, md: 8 },
              pb: { xs: 4, md: 6 },
            }}
          >
            <Box sx={{ maxWidth: 820, mx: "auto" }}>
              {blog.category && (
                <Chip
                  label={blog.category}
                  size="small"
                  sx={{
                    bgcolor: "rgba(255,255,255,0.2)",
                    color: "white",
                    fontWeight: 700,
                    fontSize: "0.8rem",
                    mb: 2,
                    backdropFilter: "blur(6px)",
                  }}
                />
              )}
              <Typography
                variant="h2"
                component="h1"
                sx={{
                  color: "white",
                  fontWeight: 800,
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  lineHeight: 1.15,
                  fontSize: { xs: "1.85rem", sm: "2.5rem", md: "3.2rem" },
                  letterSpacing: "-0.02em",
                }}
              >
                {blog.title}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Grow>

      {/* Main Content Column */}
      <Box sx={{ maxWidth: 820, mx: "auto", px: { xs: 2, sm: 3, md: 2 }, mt: { xs: -3, md: -4 }, pb: 12, position: "relative" }}>
        <Grow in timeout={650}>
          <Paper
            elevation={0}
            sx={{
              bgcolor: "background.paper",
              borderRadius: 4,
              boxShadow: "0 16px 48px rgba(0,0,0,0.08)",
              border: "1px solid",
              borderColor: "divider",
              p: { xs: 3, sm: 5, md: 6 },
            }}
          >
            {/* Author Header Bar */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 2,
                pb: 3,
                mb: 4,
                borderBottom: "1px solid",
                borderColor: "divider",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.8 }}>
                <Avatar
                  src={blog.User?.profileImage ? getImageUrl(blog.User.profileImage) : null}
                  sx={{ bgcolor: "primary.main", width: 48, height: 48, fontWeight: 700, fontSize: 18 }}
                >
                  {getAuthorName(blog.User).charAt(0).toUpperCase()}
                </Avatar>
                <Box>
                  <Typography sx={{ fontWeight: 700, fontSize: "1rem", color: "text.primary" }}>
                    {getAuthorName(blog.User)}
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, mt: 0.25, flexWrap: "wrap" }}>
                    <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 500 }}>
                      {formatDate(blog.publishedAt || blog.createdAt)}
                    </Typography>
                    <Box sx={{ width: 3, height: 3, borderRadius: "50%", bgcolor: "text.secondary" }} />
                    <AccessTimeIcon sx={{ fontSize: 13, color: "text.secondary" }} />
                    <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 500 }}>
                      {getReadTime(blog.content)}
                    </Typography>
                  </Box>
                </Box>
              </Box>

              {/* Share & Stats Buttons */}
              <Stack direction="row" spacing={1} alignItems="center">
                <Button
                  onClick={handleLike}
                  variant="outlined"
                  size="small"
                  startIcon={liked ? <FavoriteIcon color="error" sx={{ fontSize: 18 }} /> : <FavoriteBorderIcon sx={{ fontSize: 18 }} />}
                  sx={{
                    borderRadius: 3,
                    borderColor: "divider",
                    color: "text.primary",
                    fontWeight: 600,
                    px: 1.5,
                    "&:hover": { borderColor: "error.main", color: "error.main" },
                  }}
                >
                  {blog.likes ?? 0}
                </Button>

                <Tooltip title={copied ? "Link copied to clipboard!" : "Copy link"} arrow>
                  <IconButton
                    onClick={handleCopyLink}
                    size="small"
                    sx={{
                      border: "1px solid",
                      borderColor: "divider",
                      borderRadius: 2.5,
                      p: 1,
                      transition: "all 0.2s ease",
                      "&:hover": { borderColor: "text.primary", bgcolor: "action.hover" },
                    }}
                  >
                    <LinkIcon sx={{ fontSize: 18 }} />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Box>

            {/* Formatted Markdown Content */}
            <MarkdownContent content={blog.content} />

            {/* Tags Section */}
            {tagsList.length > 0 && (
              <Box sx={{ mt: 5, pt: 3, borderTop: "1px solid", borderColor: "divider" }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: "text.secondary", display: "block", mb: 1.5, letterSpacing: 1.5, textTransform: "uppercase" }}>
                  Topics & Tags
                </Typography>
                <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                  {tagsList.map((tag, tIdx) => (
                    <Chip
                      key={tIdx}
                      label={`#${tag}`}
                      size="small"
                      sx={{
                        bgcolor: "background.default",
                        fontWeight: 600,
                        fontSize: "0.8rem",
                        borderRadius: 2,
                      }}
                    />
                  ))}
                </Box>
              </Box>
            )}

            {/* Author Bio Box */}
            <Box
              sx={{
                mt: 5,
                p: 3,
                bgcolor: "background.default",
                borderRadius: 3,
                border: "1px solid",
                borderColor: "divider",
                display: "flex",
                alignItems: "center",
                gap: 2.5,
              }}
            >
              <Avatar
                src={blog.User?.profileImage ? getImageUrl(blog.User.profileImage) : null}
                sx={{ bgcolor: "primary.main", width: 56, height: 56, fontSize: 20, fontWeight: 700 }}
              >
                {getAuthorName(blog.User).charAt(0).toUpperCase()}
              </Avatar>
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ fontWeight: 700, fontSize: "1.05rem" }}>
                  Written by {getAuthorName(blog.User)}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                  {blog.User?.email} · {blog.User?.role ? blog.User.role.toUpperCase() : "AUTHOR"}
                </Typography>
              </Box>
            </Box>

            {/* Author / Admin Action Buttons */}
            {canManage && (
              <Box sx={{ display: "flex", gap: 2, mt: 5, pt: 3, borderTop: "1px solid", borderColor: "divider" }}>
                <Button
                  onClick={() => navigate(`/edit/${blog.id}`)}
                  variant="contained"
                  startIcon={<EditIcon sx={{ fontSize: 16 }} />}
                  sx={{
                    borderRadius: 2,
                    fontWeight: 700,
                    px: 3,
                    py: 1,
                  }}
                >
                  Edit Story
                </Button>
                <Button
                  onClick={() => setDeleteDialogOpen(true)}
                  variant="outlined"
                  color="error"
                  startIcon={<DeleteIcon sx={{ fontSize: 16 }} />}
                  sx={{
                    borderRadius: 2,
                    fontWeight: 700,
                    px: 3,
                    py: 1,
                  }}
                >
                  Delete Story
                </Button>
              </Box>
            )}
          </Paper>
        </Grow>
      </Box>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        PaperProps={{ sx: { borderRadius: 3, maxWidth: 440 } }}
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Delete this story?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to permanently delete "{blog.title}"? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} color="inherit">
            Cancel
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
            disabled={deleteLoading}
          >
            {deleteLoading ? "Deleting..." : "Delete Story"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default Singleblog;