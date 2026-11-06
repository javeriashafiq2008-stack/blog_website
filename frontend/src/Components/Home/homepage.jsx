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
  Stack,
} from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { getBlogs } from "../Features/blogSlice";
import PageLoader from "../UI/PageLoader";
import EmptyState from "../UI/EmptyState";
import { getImageUrl, DEFAULT_IMAGE } from "../../utils/imageUtils";
import { useDemoMode } from "../../demo/useDemoMode";

const CATEGORIES = [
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

const FALLBACK_IMAGE = DEFAULT_IMAGE;

function Homepage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const demo = useDemoMode();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get("q")?.toLowerCase() || "";
  const selectedCategory = searchParams.get("category") || "All";

  const blogs = useSelector((state) => state.blog.blogs || []);
  const loading = useSelector((state) => state.blog.loading);
  const error = useSelector((state) => state.blog.error);

  const [pageState, setPageState] = useState({
    key: `${searchQuery}::${selectedCategory}`,
    page: 1,
  });
  const blogsPerPage = 8;

  const filterKey = `${searchQuery}::${selectedCategory}`;
  const page = pageState.key === filterKey ? pageState.page : 1;
  const setPage = (nextPage) => setPageState({ key: filterKey, page: nextPage });

  useEffect(() => {
    dispatch(getBlogs());
  }, [dispatch]);

  const handleCategorySelect = (category) => {
    const nextParams = new URLSearchParams(searchParams);
    if (category === "All") {
      nextParams.delete("category");
    } else {
      nextParams.set("category", category);
    }
    setSearchParams(nextParams);
  };

  const filteredBlogs = useMemo(() => {
    return blogs.filter((b) => {
      const matchesCategory =
        selectedCategory === "All" ||
        (b.category && b.category.toLowerCase() === selectedCategory.toLowerCase());

      const matchesSearch =
        !searchQuery ||
        b.title?.toLowerCase().includes(searchQuery) ||
        b.content?.toLowerCase().includes(searchQuery) ||
        b.excerpt?.toLowerCase().includes(searchQuery) ||
        b.User?.name?.toLowerCase().includes(searchQuery) ||
        b.User?.email?.toLowerCase().includes(searchQuery);

      return matchesCategory && matchesSearch;
    });
  }, [blogs, searchQuery, selectedCategory]);

  const totalPages = Math.ceil(filteredBlogs.length / blogsPerPage);
  const paginatedBlogs = filteredBlogs.slice((page - 1) * blogsPerPage, page * blogsPerPage);
  const featuredBlog = paginatedBlogs[0];
  const restBlogs = paginatedBlogs.slice(1);

  const handlePageChange = (_, value) => {
    setPage(value);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getPreview = (blog, limit = 110) => {
    const text = blog.excerpt || blog.content || "";
    if (!text) return "";
    const clean = text.replace(/#+\s*/g, "").replace(/[*`_]/g, "").trim();
    return clean.length > limit ? clean.slice(0, limit) + "..." : clean;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-PK", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getAuthorName = (user) => {
    return user?.name || user?.email?.split("@")[0] || "Unknown Author";
  };

  return (
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh" }}>
      <Box sx={{ maxWidth: 1180, mx: "auto", px: { xs: 2, sm: 3, md: 4 }, pt: { xs: 5, md: 8 }, pb: 8 }}>
        {/* Header Hero Section */}
        <Fade in timeout={500}>
          <Box sx={{ mb: 5, textAlign: { xs: "left", md: "center" } }}>
            <Typography
              sx={{
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: 3,
                color: "text.secondary",
                textTransform: "uppercase",
                mb: 1.5,
              }}
            >
              The Readium Journal
            </Typography>
            <Typography
              variant="h2"
              sx={{
                fontWeight: 800,
                fontSize: { xs: "2.1rem", sm: "2.8rem", md: "3.4rem" },
                lineHeight: 1.12,
                letterSpacing: "-0.035em",
                color: "text.primary",
              }}
            >
              {searchQuery ? `Search results for "${searchParams.get("q")}"` : "Stories that inspire & educate"}
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ mt: 1.5, maxWidth: 540, mx: { xs: 0, md: "auto" }, fontSize: "1.05rem", lineHeight: 1.6 }}
            >
              Curated articles on software engineering, AI, modern web stacks, design systems, and career growth.
            </Typography>
          </Box>
        </Fade>

        {/* Category Filter Chips */}
        <Box
          sx={{
            display: "flex",
            gap: 1,
            overflowX: "auto",
            pb: 2,
            mb: 5,
            scrollbarWidth: "none",
            "&::-webkit-scrollbar": { display: "none" },
            justifyContent: { xs: "flex-start", md: "center" },
            flexWrap: { xs: "nowrap", md: "wrap" },
          }}
        >
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <Chip
                key={cat}
                label={cat}
                clickable
                onClick={() => handleCategorySelect(cat)}
                sx={{
                  fontWeight: 600,
                  fontSize: "0.85rem",
                  px: 1,
                  py: 2.2,
                  borderRadius: 3,
                  bgcolor: isSelected ? "primary.main" : "background.paper",
                  color: isSelected ? "primary.contrastText" : "text.secondary",
                  border: "1px solid",
                  borderColor: isSelected ? "primary.main" : "divider",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    bgcolor: isSelected ? "primary.dark" : "action.hover",
                    borderColor: isSelected ? "primary.dark" : "text.secondary",
                  },
                }}
              />
            );
          })}
        </Box>

        {loading && <PageLoader message="Loading articles..." />}

        {error && !loading && !demo.active && (
          <Alert severity="error" sx={{ mb: 4, borderRadius: 2 }}>
            {typeof error === "string" ? error : "Failed to load blog posts. Please check your database connection."}
          </Alert>
        )}

        {!loading && filteredBlogs.length === 0 && (
          <EmptyState
            title={searchQuery || selectedCategory !== "All" ? "No matching stories found" : "No blogs available"}
            description={
              searchQuery || selectedCategory !== "All"
                ? "Try clearing filters or searching for something else."
                : "The blog is currently being prepared. Check back shortly or create a new story."
            }
            actionLabel={searchQuery || selectedCategory !== "All" ? "Clear Filters" : "Write a story"}
            onAction={() => {
              if (searchQuery || selectedCategory !== "All") {
                navigate("/");
              } else {
                navigate("/create");
              }
            }}
          />
        )}

        {!loading && paginatedBlogs.length > 0 && (
          <>
            {/* Featured Post Card */}
            {featuredBlog && (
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
                    mb: 6,
                    cursor: "pointer",
                    border: "none",
                    boxShadow: "0 12px 36px rgba(0,0,0,0.12)",
                    transition: "transform 0.3s ease, box-shadow 0.3s ease",
                    "&:hover": { transform: "translateY(-4px)", boxShadow: "0 20px 48px rgba(0,0,0,0.2)" },
                    "&:hover .feat-img": { transform: "scale(1.03)" },
                  }}
                >
                  <Box sx={{ flex: 1.1, overflow: "hidden", minHeight: { xs: 240, md: 360 } }}>
                    <CardMedia
                      component="img"
                      image={getImageUrl(featuredBlog.coverImage, FALLBACK_IMAGE)}
                      alt={featuredBlog.title}
                      className="feat-img"
                      onError={(e) => {
                        e.target.src = FALLBACK_IMAGE;
                      }}
                      sx={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s ease" }}
                    />
                  </Box>
                  <Box
                    sx={{
                      flex: 1,
                      p: { xs: 3.5, md: 5 },
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                      <Chip
                        label="Featured Story"
                        size="small"
                        sx={{
                          bgcolor: "rgba(255,255,255,0.15)",
                          color: "white",
                          fontWeight: 700,
                        }}
                      />
                      {featuredBlog.category && (
                        <Chip
                          label={featuredBlog.category}
                          size="small"
                          sx={{
                            bgcolor: "rgba(255,255,255,0.1)",
                            color: "rgba(255,255,255,0.9)",
                            fontWeight: 600,
                          }}
                        />
                      )}
                    </Box>

                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 800,
                        lineHeight: 1.22,
                        mb: 1.5,
                        fontSize: { xs: "1.5rem", md: "1.9rem" },
                        letterSpacing: "-0.025em",
                      }}
                    >
                      {featuredBlog.title}
                    </Typography>
                    <Typography sx={{ color: "rgba(255,255,255,0.72)", mb: 3, lineHeight: 1.6, fontSize: "0.98rem" }}>
                      {getPreview(featuredBlog, 160)}
                    </Typography>

                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 2 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Avatar
                          src={featuredBlog.User?.profileImage ? getImageUrl(featuredBlog.User.profileImage) : null}
                          sx={{ bgcolor: "white", color: "black", width: 34, height: 34, fontSize: 14, fontWeight: 700 }}
                        >
                          {getAuthorName(featuredBlog.User).charAt(0).toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" sx={{ color: "white", fontWeight: 600 }}>
                            {getAuthorName(featuredBlog.User)}
                          </Typography>
                          <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.6)" }}>
                            {formatDate(featuredBlog.publishedAt || featuredBlog.createdAt)}
                          </Typography>
                        </Box>
                      </Box>

                      <Stack direction="row" spacing={2} sx={{ color: "rgba(255,255,255,0.7)", fontSize: "0.85rem" }}>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <VisibilityOutlinedIcon sx={{ fontSize: 16 }} />
                          <span>{featuredBlog.views ?? 0}</span>
                        </Box>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <FavoriteBorderIcon sx={{ fontSize: 16 }} />
                          <span>{featuredBlog.likes ?? 0}</span>
                        </Box>
                      </Stack>
                    </Box>
                  </Box>
                </Card>
              </Grow>
            )}

            {/* Grid of Remaining Stories */}
            {restBlogs.length > 0 && (
              <>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 4 }}>
                  <Typography sx={{ fontSize: 12, fontWeight: 800, letterSpacing: 2.5, color: "text.secondary", textTransform: "uppercase" }}>
                    Recent Stories
                  </Typography>
                  <Box sx={{ flexGrow: 1, height: "1px", bgcolor: "divider" }} />
                </Box>

                <Grid container spacing={3.5}>
                  {restBlogs.map((blog, index) => (
                    <Grid size={{ xs: 12, sm: 6, md: 4 }} key={blog.id}>
                      <Grow in timeout={350 + index * 80}>
                        <Card
                          onClick={() => navigate(`/blogs/${blog.id}`)}
                          sx={{
                            height: "100%",
                            display: "flex",
                            flexDirection: "column",
                            cursor: "pointer",
                            borderRadius: 3.5,
                            border: "1px solid",
                            borderColor: "divider",
                            transition: "transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease",
                            "&:hover": {
                              transform: "translateY(-6px)",
                              boxShadow: "0 12px 30px rgba(0,0,0,0.08)",
                              borderColor: "text.secondary",
                            },
                            "&:hover .card-img": { transform: "scale(1.04)" },
                          }}
                        >
                          <Box sx={{ overflow: "hidden", position: "relative" }}>
                            <CardMedia
                              component="img"
                              height="200"
                              image={getImageUrl(blog.coverImage, FALLBACK_IMAGE)}
                              alt={blog.title}
                              className="card-img"
                              onError={(e) => {
                                e.target.src = FALLBACK_IMAGE;
                              }}
                              sx={{ transition: "transform 0.4s ease", objectFit: "cover" }}
                            />
                            {blog.category && (
                              <Chip
                                label={blog.category}
                                size="small"
                                sx={{
                                  position: "absolute",
                                  top: 12,
                                  left: 12,
                                  bgcolor: "rgba(0,0,0,0.75)",
                                  color: "white",
                                  fontWeight: 700,
                                  fontSize: "0.75rem",
                                  backdropFilter: "blur(4px)",
                                }}
                              />
                            )}
                          </Box>

                          <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
                            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                <Avatar
                                  src={blog.User?.profileImage ? getImageUrl(blog.User.profileImage) : null}
                                  sx={{ bgcolor: "primary.main", width: 22, height: 22, fontSize: 11, fontWeight: 700 }}
                                >
                                  {getAuthorName(blog.User).charAt(0).toUpperCase()}
                                </Avatar>
                                <Typography variant="caption" sx={{ fontWeight: 600, color: "text.secondary" }}>
                                  {getAuthorName(blog.User)}
                                </Typography>
                              </Box>
                              <Typography variant="caption" color="text.secondary">
                                {formatDate(blog.publishedAt || blog.createdAt)}
                              </Typography>
                            </Box>

                            <Typography
                              variant="h6"
                              sx={{
                                fontWeight: 700,
                                lineHeight: 1.35,
                                mb: 1,
                                letterSpacing: "-0.015em",
                                fontSize: "1.1rem",
                              }}
                            >
                              {blog.title}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6, fontSize: "0.9rem" }}>
                              {getPreview(blog, 120)}
                            </Typography>
                          </CardContent>

                          <CardActions sx={{ px: 2.5, pb: 2.5, pt: 0, justifyContent: "space-between", alignItems: "center" }}>
                            <Button
                              size="small"
                              endIcon={<ArrowForwardIcon sx={{ fontSize: 15 }} />}
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/blogs/${blog.id}`);
                              }}
                              sx={{ fontWeight: 700, color: "text.primary", p: 0 }}
                            >
                              Read story
                            </Button>

                            <Stack direction="row" spacing={1.5} sx={{ color: "text.secondary", fontSize: "0.8rem" }}>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
                                <VisibilityOutlinedIcon sx={{ fontSize: 15 }} />
                                <span>{blog.views ?? 0}</span>
                              </Box>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 0.4 }}>
                                <FavoriteBorderIcon sx={{ fontSize: 15 }} />
                                <span>{blog.likes ?? 0}</span>
                              </Box>
                            </Stack>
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
