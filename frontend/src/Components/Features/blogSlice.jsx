import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../Services/api";

// GET ALL BLOGS
export const getBlogs = createAsyncThunk("blogs/getBlogs", async (_, thunkAPI) => {
  try {
    const response = await api.get("/blogs");
    return response.data.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data || "Error fetching blogs");
  }
});

// GET SINGLE BLOG
export const getBlog = createAsyncThunk("blogs/getBlog", async (id, thunkAPI) => {
  try {
    const response = await api.get(`/blogs/${id}`);
    return response.data.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data || "Error fetching blog");
  }
});

// CREATE BLOG
export const createBlog = createAsyncThunk("blogs/createBlog", async (formData, thunkAPI) => {
  try {
    const response = await api.post("/blogs", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data || "Error creating blog");
  }
});

// UPDATE BLOG
export const updateBlog = createAsyncThunk("blogs/updateBlog", async ({ id, formData }, thunkAPI) => {
  try {
    const response = await api.patch(`/blogs/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data || "Error updating blog");
  }
});

// DELETE BLOG
export const deleteBlog = createAsyncThunk("blogs/deleteBlog", async (id, thunkAPI) => {
  try {
    await api.delete(`/blogs/${id}`);
    return id;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data || "Error deleting blog");
  }
});

// INITIAL STATE
const initialState = {
  loading: false,
  blogs: [],
  blog: null,
  error: null,
};

// SLICE
const blogSlice = createSlice({
  name: "blogSlice",
  initialState,
  reducers: {},
  extraReducers: (builder) => {

    // GET ALL BLOGS
    builder
      .addCase(getBlogs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getBlogs.fulfilled, (state, action) => {
        state.loading = false;
        state.blogs = action.payload;
      })
      .addCase(getBlogs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // GET SINGLE BLOG
    builder
      .addCase(getBlog.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getBlog.fulfilled, (state, action) => {
        state.loading = false;
        state.blog = action.payload;
      })
      .addCase(getBlog.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // CREATE BLOG
    builder
      .addCase(createBlog.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createBlog.fulfilled, (state, action) => {
        state.loading = false;
        state.blogs = [...state.blogs, action.payload];
      })
      .addCase(createBlog.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // UPDATE BLOG
    builder
      .addCase(updateBlog.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateBlog.fulfilled, (state, action) => {
        state.loading = false;
        state.blogs = state.blogs.map((blog) =>
          blog.id === action.payload.id ? action.payload : blog
        );
      })
      .addCase(updateBlog.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // DELETE BLOG
    builder
      .addCase(deleteBlog.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteBlog.fulfilled, (state, action) => {
        state.loading = false;
        state.blogs = state.blogs.filter((blog) => blog.id !== action.payload);
      })
      .addCase(deleteBlog.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default blogSlice.reducer;