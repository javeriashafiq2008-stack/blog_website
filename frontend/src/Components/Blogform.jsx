import { useState, useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate, useParams } from "react-router"
import {
    Box, TextField, Button, Typography,
    Alert, CircularProgress, Fade, Grow
} from "@mui/material"
import CloudUploadIcon from "@mui/icons-material/CloudUpload"
import { useForm, Controller } from "react-hook-form"
import { createBlog, updateBlog } from "./Features/blogSlice"
import { getImageUrl } from "../utils/imageUtils"


function BlogForm({ mode = "create" }) {
const dispatch = useDispatch();
const navigate = useNavigate();
const { id } = useParams();

const { loading, error } = useSelector((state) => state.blog);

const allBlogs = useSelector((state) => state.blog.blogs || []);

const singleBlog = allBlogs.find((eachBlog) => eachBlog.id === id);

    const [imagePreview, setImagePreview] = useState(null)
    const [serverError, setServerError] = useState("")
    const [fileName, setFileName] = useState("")

    const {
        handleSubmit,
        control,
        setValue,
        formState: { errors, isSubmitting }
    } = useForm()

    // If editing, pre-fill the form with existing blog data
    useEffect(() => {
        if (mode === "edit" && singleBlog) {
            setValue("title", singleBlog.title)
            setValue("content", singleBlog.content)
            // Show existing image as preview
            if (singleBlog.coverImage) {
                setImagePreview(getImageUrl(singleBlog.coverImage))
            }
        }
    }, [mode, singleBlog, setValue])

    const onSubmit = async (data) => {
        setServerError("")
        try {
            // Build FormData — required for file upload
            const formData = new FormData()
           
            formData.append("title", data.title)
            formData.append("content", data.content)

            // Only append image if user selected a new one
            if (data.coverImage && data.coverImage[0]) {
                formData.append("coverImage", data.coverImage[0])
            }

            if (mode === "create") {
                await dispatch(createBlog(formData)).unwrap()
                navigate("/")
            } else if (mode === "edit") {
                await dispatch(updateBlog({ id, formData })).unwrap()
                navigate("/")
            }

        } catch (error) {
            setServerError(error?.message || "Something went wrong")
        }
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
                <Box sx={{
                    width: "100%",
                    maxWidth: 600,
                    bgcolor: "background.paper",
                    borderRadius: 3,
                    border: "1px solid",
                    borderColor: "divider",
                    p: { xs: 3, sm: 4 },
                }}>

                    {/* Title */}
                    <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5, letterSpacing: "-0.3px" }}>
                        {mode === "create" ? "Create Blog" : "Edit Blog"}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        {mode === "create"
                            ? "Share your thoughts with the world"
                            : "Update your blog post"}
                    </Typography>

                    {/* Server error */}
                    <Fade in={!!serverError} unmountOnExit>
                        <Box>
                            {serverError && (
                                <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                                    {serverError}
                                </Alert>
                            )}
                        </Box>
                    </Fade>

                    <Box
                        component="form"
                        onSubmit={handleSubmit(onSubmit)}
                        sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}
                    >
                        {/* Title field */}
                        <Controller
                            name="title"
                            control={control}
                            defaultValue=""
                            rules={{ required: "Title is required" }}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    fullWidth
                                    label="Blog Title"
                                    error={!!errors.title}
                                    helperText={errors.title?.message}
                                    size="small"
                                    sx={{
                                        "& .MuiOutlinedInput-root": {
                                            borderRadius: 2,
                                            transition: "box-shadow 0.25s ease",
                                            "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(0,0,0,0.08)" },
                                        },
                                    }}
                                />
                            )}
                        />

                        {/* Content field */}
                        <Controller
                            name="content"
                            control={control}
                            defaultValue=""
                            rules={{ required: "Content is required" }}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    fullWidth
                                    label="Content"
                                    multiline
                                    rows={6}
                                    error={!!errors.content}
                                    helperText={errors.content?.message}
                                    sx={{
                                        "& .MuiOutlinedInput-root": {
                                            borderRadius: 2,
                                            transition: "box-shadow 0.25s ease",
                                            "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(0,0,0,0.08)" },
                                        },
                                    }}
                                />
                            )}
                        />

                        {/* Cover image */}
                        <Box>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1, fontWeight: 600 }}>
                                Cover Image {mode === "edit" && "(leave empty to keep existing)"}
                            </Typography>

                            {/* Image preview */}
                            <Fade in={!!imagePreview} unmountOnExit>
                                <Box sx={{ mb: 1.5 }}>
                                    {imagePreview && (
                                        <Box
                                            sx={{
                                                borderRadius: 2,
                                                overflow: "hidden",
                                                border: "1px solid #e0e0e0",
                                                transition: "transform 0.3s ease, box-shadow 0.3s ease",
                                                "&:hover": {
                                                    transform: "scale(1.01)",
                                                    boxShadow: "0 6px 20px rgba(0,0,0,0.1)",
                                                },
                                            }}
                                        >
                                            <img
                                                src={imagePreview}
                                                alt="Cover preview"
                                                style={{
                                                    width: "100%",
                                                    height: 200,
                                                    objectFit: "cover",
                                                    display: "block",
                                                }}
                                            />
                                        </Box>
                                    )}
                                </Box>
                            </Fade>

                            <Controller
                                name="coverImage"
                                control={control}
                                defaultValue={null}
                                render={({ field: { onChange } }) => (
                                    <Button
                                        component="label"
                                        variant="outlined"
                                        fullWidth
                                        startIcon={<CloudUploadIcon />}
                                        sx={{
                                            borderRadius: 2,
                                            borderColor: "#d0d0d0",
                                            color: "black",
                                            fontWeight: 600,
                                            textTransform: "none",
                                            justifyContent: "flex-start",
                                            py: 1.2,
                                            px: 2,
                                            transition: "border-color 0.2s ease, background-color 0.2s ease",
                                            "&:hover": {
                                                borderColor: "black",
                                                bgcolor: "#fafafa",
                                            },
                                        }}
                                    >
                                        {fileName || "Choose an image"}
                                        <input
                                            type="file"
                                            accept="image/*"
                                            hidden
                                            onChange={(e) => {
                                                onChange(e.target.files)
                                                // Show preview of newly selected image
                                                if (e.target.files[0]) {
                                                    setImagePreview(URL.createObjectURL(e.target.files[0]))
                                                    setFileName(e.target.files[0].name)
                                                }
                                            }}
                                        />
                                    </Button>
                                )}
                            />
                        </Box>

                        {/* Submit */}
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            fullWidth
                            disabled={isSubmitting || loading}
                            sx={{ mt: 1, py: 1.5 }}
                        >
                            {isSubmitting || loading
                                ? <CircularProgress size={22} color="inherit" />
                                : mode === "create" ? "Publish Blog" : "Save Changes"}
                        </Button>

                    </Box>
                </Box>
            </Grow>
        </Box>
    )
}

export default BlogForm