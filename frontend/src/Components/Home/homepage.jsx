import { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Button,
  Chip,
  Alert,
  Pagination,
  Avatar,
  Fade,
  Grow,
} from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { getBlogs } from "../Features/blogSlice";
import PageLoader from "../UI/PageLoader";
import EmptyState from "../UI/EmptyState";
import { getImageUrl } from "../../utils/imageUtils";

function Homepage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("q")?.toLowerCase() || "";

  const blogs = useSelector((state) => state.blog.blogs || []);
  const loading = useSelector((state) => state.blog.loading);
  const error = useSelector((state) => state.blog.error);

  const [page, setPage] = useState(1);
  const blogsPerPage = 8;

  useEffect(() => {
    dispatch(getBlogs());
  }, [dispatch]);

  useEffect(() => {
    setPage(1);
  }, [searchQuery]);

  const filteredBlogs = useMemo(() => {
    if (!searchQuery) return blogs;
    return blogs.filter(
      (b) =>
        b.title?.toLowerCase().includes(searchQuery) ||
        b.content?.toLowerCase().includes(searchQuery) ||
        b.User?.email?.toLowerCase().includes(searchQuery)
    );
  }, [blogs, searchQuery]);

  const totalPages = Math.ceil(filteredBlogs.length / blogsPerPage);
  const paginatedBlogs = filteredBlogs.slice((page - 1) * blogsPerPage, page * blogsPerPage);
  const featuredBlog = paginatedBlogs[0];
  const restBlogs = paginatedBlogs.slice(1);

  const handlePageChange = (_, value) => {
    setPage(value);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getPreview = (content, limit = 100) => {
    if (!content) return "";
    return content.length > limit ? content.slice(0, limit) + "..." : content;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-PK", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <Box sx={{ bgcolor: "background.default" }}>
      <Box sx={{ maxWidth: 1180, mx: "auto", px: { xs: 2, md: 4 }, pt: { xs: 5, md: 8 }, pb: 8 }}>
        <Fade in timeout={500}>
          <Box sx={{ mb: 6, textAlign: { xs: "left", md: "center" } }}>
            <Typography
              sx={{ fontSize: 12, fontWeight: 700, letterSpacing: 3, color: "text.secondary", mb: 1 }}
            >
              THE JOURNAL
            </Typography>
            <Typography
              variant="h2"
              sx={{
                fontWeight: 800,
                fontSize: { xs: "2rem", md: "3rem" },
                lineHeight: 1.1,
                letterSpacing: "-0.03em",
              }}
            >
              {searchQuery ? `Results for "${searchParams.get("q")}"` : "Stories worth your time"}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 1.5, maxWidth: 480, mx: { xs: 0, md: "auto" } }}>
              Long-form writing, sharp takes, and ideas from our community of authors.
            </Typography>
          </Box>
        </Fade>

        {loading && <PageLoader message="Loading stories..." />}

        {error && !loading && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            Failed to load blogs
          </Alert>
        )}

        {!loading && filteredBlogs.length === 0 && (
          <EmptyState
            title={searchQuery ? "No stories found" : "No blogs yet"}
            description={
              searchQuery
                ? "Try a different search term or browse all stories."
                : "Be the first to share your story with the community."
            }
            actionLabel={searchQuery ? "View all stories" : "Write a story"}
            onAction={() => navigate(searchQuery ? "/" : "/create")}
          />
        )}

        {!loading && paginatedBlogs.length > 0 && (
          <>
            <Grow in timeout={500}>
              <Card
                onClick={() => navigate(`/blogs/${featuredBlog.id}`)}
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", md: "row" },
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                  borderRadius: 4,
                  overflow: "hidden",
                  mb: 7,
                  cursor: "pointer",
                  border: "none",
                  boxShadow: "0 12px 40px rgba(0,0,0,0.12)",
                  transition: "transform 0.3s ease, box-shadow 0.3s ease",
                  "&:hover": { transform: "translateY(-4px)", boxShadow: "0 20px 50px rgba(0,0,0,0.18)" },
                  "&:hover .feat-img": { transform: "scale(1.04)" },
                }}
              >
                <Box sx={{ flex: 1, overflow: "hidden", minHeight: { xs: 220, md: "auto" } }}>
                  <CardMedia
                    component="img"
                    image={getImageUrl(featuredBlog.coverImage, "https://placehold.co/800x500/1a1a1a/ffffff?text=Featured")}
                    alt={featuredBlog.title}
                    className="feat-img"
                    sx={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s ease" }}
                  />
                </Box>
                <Box sx={{ flex: 1, p: { xs: 3, md: 5 }, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                  <Chip label="Featured" size="small" sx={{ bgcolor: "rgba(255,255,255,0.12)", color: "white", fontWeight: 700, mb: 2, alignSelf: "flex-start" }} />
                  <Typography variant="h4" sx={{ fontWeight: 800, lineHeight: 1.2, mb: 1.5, letterSpacing: "-0.02em" }}>
                    {featuredBlog.title}
                  </Typography>
                  <Typography sx={{ color: "rgba(255,255,255,0.65)", mb: 3 }}>
                    {getPreview(featuredBlog.content, 160)}
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <Avatar sx={{ bgcolor: "white", color: "black", width: 30, height: 30, fontSize: 13 }}>
                      {(featuredBlog.User?.email || "U").charAt(0).toUpperCase()}
                    </Avatar>
                    <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.7)" }}>
                      {featuredBlog.User?.email || "Unknown"} · {formatDate(featuredBlog.createdAt)}
                    </Typography>
                  </Box>
                </Box>
              </Card>
            </Grow>

            {restBlogs.length > 0 && (
              <>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 4 }}>
                  <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: 3, color: "text.secondary" }}>
                    MORE STORIES
                  </Typography>
                  <Box sx={{ flexGrow: 1, height: "1px", bgcolor: "divider" }} />
                </Box>

                <Grid container spacing={3}>
                  {restBlogs.map((blog, index) => (
                    <Grid item xs={12} sm={6} md={4} key={blog.id}>
                      <Grow in timeout={400 + index * 100}>
                        <Card
                          onClick={() => navigate(`/blogs/${blog.id}`)}
                          sx={{
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            cursor: "pointer",
                            transition: "transform 0.25s ease, box-shadow 0.25s ease",
                            "&:hover": { transform: "translateY(-6px)", boxShadow: "0 12px 32px rgba(0,0,0,0.08)" },
                            "&:hover .card-img": { transform: "scale(1.05)" },
                          }}
                        >
                          <Box sx={{ overflow: "hidden" }}>
                            <CardMedia
                              component="img"
                              height="190"
                              image={getImageUrl(blog.coverImage)}
                              alt={blog.title}
                              className="card-img"
                              sx={{ transition: "transform 0.4s ease" }}
                            />
                          </Box>
                          <CardContent sx={{ flexGrow: 1 }}>
                            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
                              <Chip
                                avatar={<Avatar sx={{ bgcolor: "primary.main", fontSize: 11 }}>{(blog.User?.email || "U").charAt(0).toUpperCase()}</Avatar>}
                                label={blog.User?.email || "Unknown"}
                                size="small"
                                sx={{ maxWidth: 160, bgcolor: "background.default" }}
                              />
                              <Typography variant="caption" color="text.secondary">
                                {formatDate(blog.createdAt)}
                              </Typography>
                            </Box>
                            <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.3, mb: 1, letterSpacing: "-0.01em" }}>
                              {blog.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                              {getPreview(blog.content)}
                            </Typography>
                          </CardContent>
                          <CardActions sx={{ px: 2, pb: 2 }}>
                            <Button
                              size="small"
                              endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />}
                              onClick={(e) => { e.stopPropagation(); navigate(`/blogs/${blog.id}`); }}
                              sx={{ fontWeight: 700, color: "text.primary" }}
                            >
                              Read Story
                            </Button>
                          </CardActions>
                        </Card>
                      </Grow>
                    </Grid>
                  ))}
                </Grid>
              </>
            )}
          </>
        )}

        {!loading && totalPages > 1 && (
          <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
            <Pagination
              count={totalPages}
              page={page}
              onChange={handlePageChange}
              shape="rounded"
              sx={{
                "& .Mui-selected": { bgcolor: "primary.main !important", color: "white" },
              }}
            />
          </Box>
        )}
      </Box>
    </Box>
  );
}

export default Homepage;
