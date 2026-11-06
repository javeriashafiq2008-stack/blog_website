import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import {
  Box,
  Typography,
  Button,
  IconButton,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Grid,
  Tabs,
  Tab,
  Tooltip,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import VisibilityIcon from "@mui/icons-material/Visibility";

import { deleteBlog, getMyBlogs } from "../Features/blogSlice";
import PageLoader from "../UI/PageLoader";
import EmptyState from "../UI/EmptyState";
import { getImageUrl, DEFAULT_IMAGE } from "../../utils/imageUtils";
import { useDemoMode } from "../../demo/useDemoMode";

function StatCard({ label, value }) {
  return (
    <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
      <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>
        {label}
      </Typography>
      <Typography variant="h4" sx={{ fontWeight: 800, mt: 0.5, letterSpacing: "-0.02em" }}>
        {value ?? 0}
      </Typography>
    </Paper>
  );
}

function AuthorDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const demo = useDemoMode();

  const { myBlogs, loading, error } = useSelector((state) => state.blog);
  const user = useSelector((state) => state.authentication.authentication.user);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedBlogId, setSelectedBlogId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [statusTab, setStatusTab] = useState("all");

  useEffect(() => {
    dispatch(getMyBlogs());
  }, [dispatch]);

  const stats = useMemo(() => {
    const total = myBlogs.length;
    const published = myBlogs.filter((b) => b.status === "published").length;
    const drafts = myBlogs.filter((b) => b.status === "draft").length;
    const views = myBlogs.reduce((acc, b) => acc + (b.views || 0), 0);
    return { total, published, drafts, views };
  }, [myBlogs]);

  const filteredBlogs = useMemo(() => {
    if (statusTab === "all") return myBlogs;
    return myBlogs.filter((b) => b.status === statusTab);
  }, [myBlogs, statusTab]);

  const handleDeleteConfirm = async () => {
    setDeleteLoading(true);
    try {
      await dispatch(deleteBlog(selectedBlogId)).unwrap();
    } finally {
      setDeleteLoading(false);
      setDeleteDialogOpen(false);
      setSelectedBlogId(null);
    }
  };

  const getStatusColor = (status) => {
    if (status === "published") return "success";
    if (status === "draft") return "default";
    return "warning";
  };

  return (
    <Box sx={{ bgcolor: "background.default", py: { xs: 4, md: 6 }, minHeight: "85vh" }}>
      <Box sx={{ maxWidth: 1120, mx: "auto", px: { xs: 2, md: 3 } }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4, flexWrap: "wrap", gap: 2 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: "-0.02em" }}>
              Author Studio
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Welcome back, {user?.name || user?.email}! Manage your drafts, publications, and readership metrics.
            </Typography>
          </Box>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => navigate("/create")}
            sx={{ px: 2.5, py: 1, borderRadius: 2.5, fontWeight: 700 }}
          >
            New Story
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {typeof error === "string" ? error : "Failed to load blogs"}
          </Alert>
        )}

        {demo.active && (
          <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
            Demo studio — stories, drafts and reader counts are stored in this
            browser. Try creating a story; it will appear on the home page.
          </Alert>
        )}

        {/* Stats Grid */}
        <Grid container spacing={2.5} sx={{ mb: 4 }}>
          <Grid size={{ xs: 6, sm: 3 }}>
            <StatCard label="Total Stories" value={stats.total} />
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <StatCard label="Published" value={stats.published} />
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <StatCard label="Drafts" value={stats.drafts} />
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <StatCard label="Total Readers" value={stats.views.toLocaleString()} />
          </Grid>
        </Grid>

        {/* Status Filter Tabs */}
        <Tabs
          value={statusTab}
          onChange={(_, val) => setStatusTab(val)}
          sx={{ mb: 3, borderBottom: "1px solid", borderColor: "divider" }}
        >
          <Tab label={`All (${stats.total})`} value="all" sx={{ fontWeight: 600 }} />
          <Tab label={`Published (${stats.published})`} value="published" sx={{ fontWeight: 600 }} />
          <Tab label={`Drafts (${stats.drafts})`} value="draft" sx={{ fontWeight: 600 }} />
          <Tab label="Scheduled" value="scheduled" sx={{ fontWeight: 600 }} />
        </Tabs>

        {loading ? (
          <PageLoader message="Loading your studio..." />
        ) : filteredBlogs.length === 0 ? (
          <EmptyState
            title={statusTab === "all" ? "No stories yet" : `No ${statusTab} stories`}
            description={
              statusTab === "all"
                ? "Start writing and share your knowledge with thousands of readers."
                : `You don't have any stories under the "${statusTab}" status.`
            }
            actionLabel="Write a story"
            onAction={() => navigate("/create")}
          />
        ) : (
          <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3.5, overflow: "hidden" }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "background.paper" }}>
                  <TableCell sx={{ fontWeight: 700, width: 80 }}>Cover</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Story Details</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Category</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Views</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, whiteSpace: "nowrap", minWidth: 132 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredBlogs.map((blog) => (
                  <TableRow key={blog.id} hover sx={{ "&:last-child td": { border: 0 } }}>
                    <TableCell>
                      <Box
                        component="img"
                        src={getImageUrl(blog.coverImage, DEFAULT_IMAGE)}
                        alt=""
                        onError={(e) => {
                          e.target.src = DEFAULT_IMAGE;
                        }}
                        sx={{ width: 72, height: 48, objectFit: "cover", borderRadius: "8px", border: "1px solid", borderColor: "divider" }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontWeight: 700, fontSize: "0.95rem" }}>{blog.title}</Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block", maxWidth: 300, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {blog.excerpt || blog.content}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary", fontWeight: 500 }}>
                        {blog.category || "General"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={blog.status || "published"}
                        size="small"
                        color={getStatusColor(blog.status)}
                        sx={{ fontWeight: 700, textTransform: "capitalize", fontSize: "0.75rem" }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {blog.views ?? 0}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(blog.createdAt).toLocaleDateString("en-PK", { month: "short", day: "numeric", year: "numeric" })}
                      </Typography>
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                      <Tooltip title="View Story" arrow>
                        <IconButton
                          aria-label="View story"
                          onClick={() => navigate(`/blogs/${blog.id}`)}
                          size="small"
                          sx={{ mr: 0.5 }}
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit Story" arrow>
                        <IconButton
                          aria-label="Edit story"
                          onClick={() => navigate(`/edit/${blog.id}`)}
                          size="small"
                          sx={{ mr: 0.5 }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete Story" arrow>
                        <IconButton
                          aria-label="Delete story"
                          onClick={() => { setSelectedBlogId(blog.id); setDeleteDialogOpen(true); }}
                          size="small"
                          sx={{ color: "error.main" }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>

      {/* Delete Story Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        PaperProps={{ sx: { borderRadius: 3, maxWidth: 440 } }}
      >
        <DialogTitle sx={{ fontWeight: 800 }}>Delete this story?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This action cannot be undone. The story and its publication record will be permanently deleted from the database.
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

export default AuthorDashboard;
