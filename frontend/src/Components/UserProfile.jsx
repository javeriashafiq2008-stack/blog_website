import { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  Box, Typography, TextField, Button,
  Avatar, Chip, Divider, Alert, CircularProgress, IconButton,
} from "@mui/material";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import { updateProfile, uploadProfileImage } from "./Features/authenticationSlice";
import PageLoader from "./UI/PageLoader";
import { getImageUrl, getUserId } from "../utils/imageUtils";
import { useDemoMode } from "../demo/useDemoMode";

function UserProfile() {
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const demo = useDemoMode();

  const user = useSelector((state) => state.authentication.authentication.user);
  const loading = useSelector((state) => state.authentication.loading);

  const [editMode, setEditMode] = useState(false);
  const [serverError, setServerError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({ name: "", email: "" });

  useEffect(() => {
    if (user) {
      setFormData({ name: user.name || "", email: user.email || "" });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    setSuccessMsg("");
    try {
      await dispatch(updateProfile(formData)).unwrap();
      setSuccessMsg("Profile updated successfully");
      setEditMode(false);
    } catch (error) {
      setServerError(typeof error === "string" ? error : "Something went wrong");
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setServerError("");
    setSuccessMsg("");
    try {
      const formDataUpload = new FormData();
      formDataUpload.append("image", file);
      await dispatch(uploadProfileImage(formDataUpload)).unwrap();
      setSuccessMsg("Profile photo updated");
    } catch (error) {
      setServerError(typeof error === "string" ? error : "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  if (!user) {
    return <PageLoader message="Loading profile..." />;
  }

  const avatarSrc = user.profileImage ? getImageUrl(user.profileImage) : null;
  const userId = getUserId(user);

  return (
    <Box sx={{ bgcolor: "background.default", py: { xs: 4, md: 6 }, px: 2 }}>
      <Box sx={{ maxWidth: 680, mx: "auto", display: "flex", flexDirection: "column", gap: 3 }}>
        {demo.active && (
          <Alert severity="info" sx={{ borderRadius: 2 }}>
            Demo profile — edits and photo uploads are saved in this browser
            only. The seeded demo password stays unchanged.
          </Alert>
        )}
        <Box sx={{ bgcolor: "background.paper", borderRadius: 3, border: "1px solid", borderColor: "divider", p: { xs: 3, md: 4 } }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 3, flexWrap: "wrap" }}>
            <Box sx={{ position: "relative" }}>
              <Avatar
                src={avatarSrc}
                sx={{ width: 88, height: 88, bgcolor: "primary.main", fontSize: 32, fontWeight: 700 }}
              >
                {user?.name?.charAt(0).toUpperCase()}
              </Avatar>
              <IconButton
                size="small"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                aria-label="Upload profile photo"
                sx={{
                  position: "absolute",
                  bottom: -4,
                  right: -4,
                  bgcolor: "background.paper",
                  border: "1px solid",
                  borderColor: "divider",
                  "&:hover": { bgcolor: "background.default" },
                }}
              >
                {uploading ? <CircularProgress size={16} /> : <PhotoCameraIcon fontSize="small" />}
              </IconButton>
              <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleImageUpload} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: "-0.02em" }}>{user?.name}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{user?.email}</Typography>
              <Chip label={user?.role || "reader"} size="small" sx={{ bgcolor: "background.default", fontWeight: 600, textTransform: "capitalize" }} />
            </Box>
          </Box>
        </Box>

        <Box sx={{ bgcolor: "background.paper", borderRadius: 3, border: "1px solid", borderColor: "divider", p: { xs: 3, md: 4 } }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>Profile Details</Typography>
            <Button
              variant={editMode ? "outlined" : "contained"}
              color="primary"
              size="small"
              onClick={() => { setEditMode(!editMode); setServerError(""); setSuccessMsg(""); }}
            >
              {editMode ? "Cancel" : "Edit Profile"}
            </Button>
          </Box>

          <Divider sx={{ mb: 3 }} />

          {serverError && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{serverError}</Alert>}
          {successMsg && <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }}>{successMsg}</Alert>}

          <Box component="form" onSubmit={handleSubmit} sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <TextField fullWidth label="Full Name" name="name" value={formData.name} onChange={handleChange} disabled={!editMode} />
            <TextField fullWidth label="Email Address" name="email" type="email" value={formData.email} onChange={handleChange} disabled={!editMode} />
            <TextField fullWidth label="Role" value={user?.role || ""} disabled />
            <TextField
              fullWidth
              label="Member Since"
              value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-PK", { year: "numeric", month: "long", day: "numeric" }) : ""}
              disabled
            />
            {editMode && (
              <Button type="submit" variant="contained" color="primary" fullWidth disabled={loading} sx={{ py: 1.5 }}>
                {loading ? <CircularProgress size={22} color="inherit" /> : "Save Changes"}
              </Button>
            )}
          </Box>
        </Box>

        <Box sx={{ bgcolor: "background.paper", borderRadius: 3, border: "1px solid", borderColor: "divider", p: { xs: 3, md: 4 } }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>Account Info</Typography>
          <Divider sx={{ mb: 3 }} />
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography variant="body2" color="text.secondary">User ID</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 11 }}>{userId}</Typography>
            </Box>
            <Divider />
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography variant="body2" color="text.secondary">Account Type</Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, textTransform: "capitalize" }}>{user?.role || "reader"}</Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default UserProfile;
