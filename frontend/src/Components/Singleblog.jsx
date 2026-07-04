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
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import LinkIcon from "@mui/icons-material/Link";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import { getBlog, deleteBlog } from "./Features/blogSlice";
import PageLoader from "./UI/PageLoader";
import { getImageUrl, getUserId } from "../utils/imageUtils";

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

  useEffect(() => {
    dispatch(getBlog(id));
  }, [dispatch, id]);

  // Purely cosmetic reading-progress bar — doesn't touch any existing data flow
  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0);
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this blog?")) {
      try {
        await dispatch(deleteBlog(id)).unwrap();
        navigate("/");
      } catch (err) {
        console.error("Failed to delete the blog:", err);
      }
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

  if (loading) {
    return <PageLoader message="Loading story..." />;
  }

  if (error) {
    return (
      <Box sx={{ minHeight: "100vh", bgcolor: "#f7f6f3", pt: 10, px: 2 }}>
        <Box sx={{ maxWidth: 720, mx: "auto" }}>
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            {typeof error === "string" ? error : "Failed to load blog"}
          </Alert>
          <Button
            onClick={() => navigate("/")}
            sx={{ mt: 2, borderRadius: 2, fontWeight: 700, color: "black", borderColor: "black" }}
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
      <Box sx={{ minHeight: "100vh", bgcolor: "#f7f6f3", pt: 10, px: 2 }}>
        <Box sx={{ maxWidth: 720, mx: "auto", textAlign: "center" }}>
          <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 600 }}>
            Blog not found.
          </Typography>
          <Button
            onClick={() => navigate("/")}
            sx={{ mt: 2, borderRadius: 2, fontWeight: 700, color: "black", borderColor: "black" }}
            variant="outlined"
          >
            Back to Home
          </Button>
        </Box>
      </Box>
    );
  }

  const currentUserId = getUserId(currentUser);
  const isAuthor = currentUserId && blog.userid === currentUserId;

  const imageUrl = getImageUrl(blog.coverImage, "https://placehold.co/1600x800/1a1a1a/ffffff?text=No+Image");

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
          bgcolor: "black",
          zIndex: 1300,
          transition: "width 0.1s linear",
        }}
      />

      {/* Floating back button */}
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
            bgcolor: "rgba(255,255,255,0.9)",
            backdropFilter: "blur(6px)",
            color: "black",
            fontWeight: 700,
            borderRadius: 5,
            px: 2,
            boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
            transition: "transform 0.2s ease, box-shadow 0.2s ease",
            "&:hover": {
              bgcolor: "white",
              transform: "translateX(-3px)",
              boxShadow: "0 6px 20px rgba(0,0,0,0.18)",
            },
          }}
        >
          Back
        </Button>
      </Fade>

      {/* Full-bleed hero */}
      <Grow in timeout={500}>
        <Box
          sx={{
            position: "relative",
            width: "100%",
            height: { xs: 320, sm: 440, md: 520 },
            overflow: "hidden",
          }}
        >
          <Box
            component="img"
            src={imageUrl}
            alt={blog.title}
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
                "linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.45) 70%, rgba(0,0,0,0.75) 100%)",
            }}
          />
          <Box
            sx={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              px: { xs: 3, md: 8 },
              pb: { xs: 4, md: 6 },
            }}
          >
            <Box sx={{ maxWidth: 760, mx: "auto" }}>
              <Typography
                variant="h2"
                component="h1"
                sx={{
                  color: "white",
                  fontWeight: 800,
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  lineHeight: 1.1,
                  fontSize: { xs: "1.9rem", sm: "2.6rem", md: "3.2rem" },
                }}
              >
                {blog.title}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Grow>

      {/* Content column */}
      <Box sx={{ maxWidth: 760, mx: "auto", px: { xs: 2.5, md: 2 }, mt: { xs: -3, md: -4 }, pb: 12, position: "relative" }}>
        <Grow in timeout={650}>
          <Box
            sx={{
              bgcolor: "white",
              borderRadius: 4,
              boxShadow: "0 16px 50px rgba(0,0,0,0.1)",
              border: "1px solid #ececec",
              p: { xs: 3, sm: 6 },
            }}
          >
            {/* Author bar */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 2,
                pb: 3,
                mb: 4,
                borderBottom: "1px solid #ececec",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                <Avatar sx={{ bgcolor: "black", width: 44, height: 44, fontWeight: 700 }}>
                  {(blog.User?.email || "U").charAt(0).toUpperCase()}
                </Avatar>
                <Box>
                  <Typography sx={{ fontWeight: 700, fontSize: "0.95rem", color: "#111" }}>
                    {blog.User?.email || "Unknown Author"}
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mt: 0.25 }}>
                    <Typography variant="caption" sx={{ color: "text.secondary" }}>
                      {formatDate(blog.createdAt)}
                    </Typography>
                    <Box sx={{ width: 3, height: 3, borderRadius: "50%", bgcolor: "#ccc" }} />
                    <AccessTimeIcon sx={{ fontSize: 13, color: "text.secondary" }} />
                    <Typography variant="caption" sx={{ color: "text.secondary" }}>
                      {getReadTime(blog.content)}
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Tooltip title={copied ? "Link copied!" : "Copy link"} arrow>
                <IconButton
                  onClick={handleCopyLink}
                  size="small"
                  sx={{
                    border: "1px solid #e0e0e0",
                    transition: "transform 0.2s ease, border-color 0.2s ease",
                    "&:hover": { transform: "scale(1.08)", borderColor: "black" },
                  }}
                >
                  <LinkIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Tooltip>
            </Box>

            {/* Body copy with a styled drop cap on the first letter */}
            <Typography
              variant="body1"
              sx={{
                whiteSpace: "pre-wrap",
                lineHeight: 1.95,
                color: "#222",
                fontSize: "1.08rem",
                "&::first-letter": {
                  float: "left",
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontSize: "3.6rem",
                  fontWeight: 800,
                  lineHeight: 0.85,
                  pr: 1.5,
                  pt: 0.5,
                },
              }}
            >
              {blog.content}
            </Typography>

            {isAuthor && (
              <Box sx={{ display: "flex", gap: 2, mt: 6, borderTop: "1px solid #ececec", pt: 4 }}>
                <Button
                  onClick={() => navigate(`/edit/${blog.id}`)}
                  variant="contained"
                  sx={{
                    bgcolor: "black",
                    borderRadius: 2,
                    fontWeight: 700,
                    px: 3,
                    transition: "transform 0.2s ease, box-shadow 0.2s ease",
                    "&:hover": { bgcolor: "#333", transform: "translateY(-2px)", boxShadow: 3 },
                    "&:active": { transform: "translateY(0px) scale(0.98)" },
                  }}
                >
                  Edit Post
                </Button>
                <Button
                  onClick={handleDelete}
                  variant="outlined"
                  color="error"
                  sx={{
                    borderRadius: 2,
                    fontWeight: 700,
                    px: 3,
                    transition: "transform 0.2s ease",
                    "&:hover": { transform: "translateY(-2px)" },
                  }}
                >
                  Delete Post
                </Button>
              </Box>
            )}
          </Box>
        </Grow>
      </Box>
    </Box>
  );
}

export default Singleblog;