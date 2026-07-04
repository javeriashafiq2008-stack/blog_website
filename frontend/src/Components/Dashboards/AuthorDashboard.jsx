import { useEffect, useState } from "react";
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
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";

import { deleteBlog, getBlogs } from "../Features/blogSlice";
import PageLoader from "../UI/PageLoader";
import EmptyState from "../UI/EmptyState";
import { getImageUrl, getUserId } from "../../utils/imageUtils";

function AuthorDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { blogs, loading, error } = useSelector((state) => state.blog);
  const user = useSelector((state) => state.authentication.authentication.user);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedBlogId, setSelectedBlogId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const userId = getUserId(user);
  const myBlogs = blogs.filter((blog) => blog.userid === userId);

  useEffect(() => {
    dispatch(getBlogs());
  }, [dispatch]);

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

  return (
    <Box sx={{ bgcolor: "background.default", py: { xs: 4, md: 6 } }}>
      <Box sx={{ maxWidth: 1100, mx: "auto", px: { xs: 2, md: 3 } }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4, flexWrap: "wrap", gap: 2 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, letterSpacing: "-0.02em" }}>
              My Stories
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Manage and edit your published content
            </Typography>
          </Box>
          <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={() => navigate("/create")}>
            New Story
          </Button>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{typeof error === "string" ? error : "Failed to load blogs"}</Alert>}

        {loading ? (
          <PageLoader message="Loading your stories..." />
        ) : myBlogs.length === 0 ? (
          <EmptyState
            title="No stories yet"
            description="Start writing and share your first story with the community."
            actionLabel="Write a story"
            onAction={() => navigate("/create")}
          />
        ) : (
          <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "background.default" }}>
                  <TableCell sx={{ fontWeight: 700 }}>Cover</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Title</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {myBlogs.map((blog) => (
                  <TableRow key={blog.id} hover sx={{ "&:last-child td": { border: 0 } }}>
                    <TableCell>
                      <Box
                        component="img"
                        src={getImageUrl(blog.coverImage, "https://placehold.co/56x40/f5f5f5/a3a3a3?text=—")}
                        alt={blog.title}
                        sx={{ width: 56, height: 40, objectFit: "cover", borderRadius: 1.5, border: "1px solid", borderColor: "divider" }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography sx={{ fontWeight: 600 }}>{blog.title}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {blog.content?.substring(0, 60)}...
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip label="Published" size="small" sx={{ bgcolor: "background.default", fontWeight: 600 }} />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {new Date(blog.createdAt).toLocaleDateString()}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <IconButton aria-label="Edit blog" onClick={() => navigate(`/edit/${blog.id}`)} size="small">
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        aria-label="Delete blog"
                        onClick={() => { setSelectedBlogId(blog.id); setDeleteDialogOpen(true); }}
                        size="small"
                        sx={{ color: "error.main" }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Delete Story?</DialogTitle>
        <DialogContent>
          <DialogContentText>This action cannot be undone. The story and its cover image will be permanently removed.</DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} color="inherit">Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained" disabled={deleteLoading}>
            {deleteLoading ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default AuthorDashboard;
