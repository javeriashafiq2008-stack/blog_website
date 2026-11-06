import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router";
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Fade,
  Grow,
  MenuItem,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { useForm, Controller, useWatch } from "react-hook-form";
import { createBlog, updateBlog, getBlog } from "./Features/blogSlice";
import { getImageUrl } from "../utils/imageUtils";
import { useDemoMode } from "../demo/useDemoMode";
import PageLoader from "./UI/PageLoader";

const CATEGORIES = [
  "General",
  "Web Development",
  "Backend Development",
  "React",
  "Artificial Intelligence",
  "Software Engineering",
  "UI/UX",
  "Developer Productivity",
  "Career & Learning",
  "Technology Trends",
];

function BlogForm({ mode = "create" }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const demo = useDemoMode();

  const { loading } = useSelector((state) => state.blog);
  const [imagePreview, setImagePreview] = useState(null);
  const [serverError, setServerError] = useState("");
  const [fileName, setFileName] = useState("");
  const [fetching, setFetching] = useState(mode === "edit");

  const {
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      title: "",
      content: "",
      category: "General",
      status: "published",
      scheduledAt: "",
      tags: "",
    },
  });

  const currentStatus = useWatch({ control, name: "status" });

  useEffect(() => {
    if (mode === "edit" && id) {
      dispatch(getBlog(id))
        .unwrap()
        .then((data) => {
          setValue("title", data.title || "");
          setValue("content", data.content || "");
          setValue("category", data.category || "General");
          setValue("status", data.status || "published");
          if (data.scheduledAt) {
            setValue("scheduledAt", new Date(data.scheduledAt).toISOString().split("T")[0]);
          }
          setValue("tags", Array.isArray(data.tags) ? data.tags.join(", ") : "");
          if (data.coverImage) {
            setImagePreview(getImageUrl(data.coverImage));
          }
        })
        .catch(() => setServerError("Failed to load blog for editing"))
        .finally(() => setFetching(false));
    }
  }, [mode, id, dispatch, setValue]);

  const onSubmit = async (data) => {
    setServerError("");
    try {
      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("content", data.content);
      formData.append("category", data.category);
      formData.append("status", data.status);
      if (data.status === "scheduled" && data.scheduledAt) {
        formData.append("scheduledAt", data.scheduledAt);
      }
      formData.append("tags", JSON.stringify(
        data.tags ? data.tags.split(",").map((t) => t.trim()).filter(Boolean) : []
      ));

      if (data.coverImage && data.coverImage[0]) {
        formData.append("coverImage", data.coverImage[0]);
      }

      if (mode === "create") {
        await dispatch(createBlog(formData)).unwrap();
        navigate("/author");
      } else {
        await dispatch(updateBlog({ id, formData })).unwrap();
        navigate("/author");
      }
    } catch (error) {
      const message = typeof error === "string" ? error : error?.message || "Something went wrong";
      setServerError(message);
    }
  };

  if (fetching) {
    return <PageLoader message="Loading post..." />;
  }

  return (
    <Box
      sx={{
        minHeight: "80vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
        py: 8,
        bgcolor: "background.default",
      }}
    >
      <Grow in timeout={500}>
        <Box
          sx={{
            width: "100%",
            maxWidth: 640,
            bgcolor: "background.paper",
            borderRadius: 3,
            border: "1px solid",
            borderColor: "divider",
            p: { xs: 3, sm: 4 },
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5, letterSpacing: "-0.3px" }}>
            {mode === "create" ? "Create Story" : "Edit Story"}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {mode === "create" ? "Share your thoughts with the world" : "Update your blog post"}
          </Typography>

          {demo.active && (
            <Alert severity="info" sx={{ mb: 2.5, borderRadius: 2 }}>
              Demo mode: this story is saved in this browser only. It will not be
              sent to a server, and it survives a page refresh.
            </Alert>
          )}

          <Fade in={!!serverError} unmountOnExit>
            <Box>{serverError && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{serverError}</Alert>}</Box>
          </Fade>

          <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Controller
              name="title"
              control={control}
              rules={{ required: "Title is required" }}
              render={({ field }) => (
                <TextField {...field} fullWidth label="Title" error={!!errors.title} helperText={errors.title?.message} />
              )}
            />

            <Controller
              name="content"
              control={control}
              rules={{ required: "Content is required" }}
              render={({ field }) => (
                <TextField {...field} fullWidth label="Content" multiline rows={8} error={!!errors.content} helperText={errors.content?.message} />
              )}
            />

            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <TextField {...field} select fullWidth label="Category">
                  {CATEGORIES.map((cat) => (
                    <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                  ))}
                </TextField>
              )}
            />

            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <TextField {...field} select fullWidth label="Status">
                  <MenuItem value="published">Published</MenuItem>
                  <MenuItem value="draft">Draft</MenuItem>
                  <MenuItem value="scheduled">Scheduled</MenuItem>
                </TextField>
              )}
            />

            {currentStatus === "scheduled" && (
              <Controller
                name="scheduledAt"
                control={control}
                rules={{ required: "Pick the date this story should go live" }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    type="date"
                    label="Publish date"
                    InputLabelProps={{ shrink: true }}
                    error={!!errors.scheduledAt}
                    helperText={errors.scheduledAt?.message}
                  />
                )}
              />
            )}

            <Controller
              name="tags"
              control={control}
              render={({ field }) => (
                <TextField {...field} fullWidth label="Tags" placeholder="React, API, Career (comma separated)" />
              )}
            />

            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 600 }}>
                Cover Image {mode === "edit" && "(leave empty to keep existing)"}
              </Typography>

              <Fade in={!!imagePreview} unmountOnExit>
                <Box sx={{ mb: 1.5 }}>
                  {imagePreview && (
                    <Box sx={{ borderRadius: 2, overflow: "hidden", border: "1px solid", borderColor: "divider" }}>
                      <img src={imagePreview} alt="Cover preview" style={{ width: "100%", height: 200, objectFit: "cover", display: "block" }} />
                    </Box>
                  )}
                </Box>
              </Fade>

              <Controller
                name="coverImage"
                control={control}
                render={({ field: { onChange } }) => (
                  <Button component="label" variant="outlined" fullWidth startIcon={<CloudUploadIcon />} sx={{ justifyContent: "flex-start" }}>
                    {fileName || "Choose an image"}
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => {
                        onChange(e.target.files);
                        if (e.target.files[0]) {
                          setImagePreview(URL.createObjectURL(e.target.files[0]));
                          setFileName(e.target.files[0].name);
                        }
                      }}
                    />
                  </Button>
                )}
              />
            </Box>

            <Button type="submit" variant="contained" color="primary" fullWidth disabled={isSubmitting || loading} sx={{ mt: 1, py: 1.5 }}>
              {isSubmitting || loading ? <CircularProgress size={22} color="inherit" /> : mode === "create" ? "Save Story" : "Save Changes"}
            </Button>
          </Box>
        </Box>
      </Grow>
    </Box>
  );
}

export default BlogForm;
