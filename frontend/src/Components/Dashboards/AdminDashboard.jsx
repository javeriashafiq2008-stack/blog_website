import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import {
  Box,
  Typography,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Alert,
  Button,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import VisibilityIcon from "@mui/icons-material/Visibility";
import {
  fetchAllUsers,
  fetchAdminStats,
  fetchAllBlogsAdmin,
  updateUserRole,
  deleteUser,
  adminDeleteBlog,
} from "../Features/adminSlice";
import PageLoader from "../UI/PageLoader";
import EmptyState from "../UI/EmptyState";
import { getImageUrl, DEFAULT_IMAGE } from "../../utils/imageUtils";
import { useDemoMode } from "../../demo/useDemoMode";

function StatCard({ label, value }) {
  return (
    <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: "1px solid", borderColor: "divider" }}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
        {label}
      </Typography>
      <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: "-0.02em" }}>
        {value ?? "—"}
      </Typography>
    </Paper>
  );
}

function AdminDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const demo = useDemoMode();
  const { users, adminBlogs, stats, loading, error } = useSelector((state) => state.admin);
  const currentUser = useSelector((state) => state.authentication.authentication.user);

  const [tab, setTab] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteType, setDeleteType] = useState(null);

  useEffect(() => {
    dispatch(fetchAdminStats());
    dispatch(fetchAllUsers());
    dispatch(fetchAllBlogsAdmin());
  }, [dispatch]);

  const handleRoleChange = async (userId, role) => {
    await dispatch(updateUserRole({ id: userId, role }));
    dispatch(fetchAdminStats());
  };

  const handleDeleteConfirm = async () => {
    if (deleteType === "user") {
      await dispatch(deleteUser(deleteTarget));
    } else if (deleteType === "blog") {
      await dispatch(adminDeleteBlog(deleteTarget));
    }
    dispatch(fetchAdminStats());
    setDeleteTarget(null);
    setDeleteType(null);
  };

  const statusColor = (status) => {
    if (status === "published") return "success";
    if (status === "draft") return "default";
    return "warning";
  };

  return (
    <Box sx={{ bgcolor: "background.default", py: { xs: 4, md: 6 } }}>
      <Box sx={{ maxWidth: 1180, mx: "auto", px: { xs: 2, md: 3 } }}>
        <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: "-0.02em", mb: 0.5 }}>
          Admin Console
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
          Manage users, content, and platform statistics
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {typeof error === "string" ? error : "Something went wrong"}
          </Alert>
        )}

        {demo.active && (
          <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
            Demo console — change a role, delete a post or inspect the sample
            statistics. All changes stay in this browser.
          </Alert>
        )}

        {loading && !stats ? (
          <PageLoader message="Loading admin data..." />
        ) : (
          <>
            <Grid container spacing={2} sx={{ mb: 4 }}>
              <Grid size={{ xs: 6, md: 3 }}>
                <StatCard label="Total Users" value={stats?.totalUsers} />
              </Grid>
              <Grid size={{ xs: 6, md: 3 }}>
                <StatCard label="Authors" value={stats?.totalAuthors} />
              </Grid>
              <Grid size={{ xs: 6, md: 3 }}>
                <StatCard label="Published Posts" value={stats?.publishedPosts} />
              </Grid>
              <Grid size={{ xs: 6, md: 3 }}>
                <StatCard label="Total Views" value={stats?.totalViews?.toLocaleString()} />
              </Grid>
            </Grid>

            <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
              <Tab label="Users" />
              <Tab label="All Posts" />
            </Tabs>

            {tab === 0 && (
              <>
                {users.length === 0 ? (
                  <EmptyState title="No users" description="Registered users will appear here." />
                ) : (
                  <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3 }}>
                    <Table>
                      <TableHead>
                        <TableRow sx={{ bgcolor: "background.default" }}>
                          <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Role</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {users.map((u) => (
                          <TableRow key={u.userid} hover>
                            <TableCell>{u.name}</TableCell>
                            <TableCell>{u.email}</TableCell>
                            <TableCell>
                              <FormControl size="small" sx={{ minWidth: 120 }}>
                                <Select
                                  value={!u.role || u.role === "user" ? "reader" : u.role}
                                  onChange={(e) => handleRoleChange(u.userid, e.target.value)}
                                  disabled={u.userid === currentUser?.userid}
                                >
                                  <MenuItem value="reader">Reader</MenuItem>
                                  <MenuItem value="author">Author</MenuItem>
                                  <MenuItem value="admin">Admin</MenuItem>
                                </Select>
                              </FormControl>
                            </TableCell>
                            <TableCell align="right">
                              <IconButton
                                size="small"
                                color="error"
                                disabled={u.userid === currentUser?.userid}
                                onClick={() => { setDeleteTarget(u.userid); setDeleteType("user"); }}
                                aria-label="Delete user"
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
              </>
            )}

            {tab === 1 && (
              <>
                {adminBlogs.length === 0 ? (
                  <EmptyState title="No posts" description="Blog posts will appear here." />
                ) : (
                  <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3.5, overflow: "hidden" }}>
                    <Table>
                      <TableHead>
                        <TableRow sx={{ bgcolor: "background.paper" }}>
                          <TableCell sx={{ fontWeight: 700 }}>Title</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Author</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Category</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Views / Likes</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {adminBlogs.map((blog) => (
                          <TableRow key={blog.id} hover>
                            <TableCell>
                              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                <Box
                                  component="img"
                                  src={getImageUrl(blog.coverImage, DEFAULT_IMAGE)}
                                  alt=""
                                  onError={(e) => {
                                    e.target.src = DEFAULT_IMAGE;
                                  }}
                                  sx={{ width: 48, height: 32, objectFit: "cover", borderRadius: 1.5, border: "1px solid", borderColor: "divider" }}
                                />
                                <Typography sx={{ fontWeight: 600 }}>{blog.title}</Typography>
                              </Box>
                            </TableCell>
                            <TableCell>{blog.User?.name || blog.User?.email}</TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                                {blog.category || "General"}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip label={blog.status} size="small" color={statusColor(blog.status)} sx={{ textTransform: "capitalize", fontWeight: 700 }} />
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {blog.views ?? 0} views · {blog.likes ?? 0} likes
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              <IconButton size="small" onClick={() => navigate(`/blogs/${blog.id}`)} aria-label="View post">
                                <VisibilityIcon fontSize="small" />
                              </IconButton>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => { setDeleteTarget(blog.id); setDeleteType("blog"); }}
                                aria-label="Delete post"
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
              </>
            )}
          </>
        )}
      </Box>

      <Dialog open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Confirm deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This will permanently delete the selected {deleteType === "user" ? "user account" : "blog post"}.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteTarget(null)} color="inherit">Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default AdminDashboard;
