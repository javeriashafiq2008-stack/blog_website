import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { blogService } from "../../services/blogService";

const messageFrom = (error, fallback) =>
  error?.message || (typeof error === "string" ? error : fallback);

export const getMyBlogs = createAsyncThunk("blogs/getMyBlogs", async (_, thunkAPI) => {
  try {
    return await blogService.mine();
  } catch (error) {
    return thunkAPI.rejectWithValue(messageFrom(error, "Error fetching your blogs"));
  }
});

// GET ALL BLOGS
export const getBlogs = createAsyncThunk("blogs/getBlogs", async (params = {}, thunkAPI) => {
  try {
    return await blogService.list(params);
  } catch (error) {
    return thunkAPI.rejectWithValue(messageFrom(error, "Error fetching blogs"));
  }
});

// GET SINGLE BLOG
export const getBlog = createAsyncThunk("blogs/getBlog", async (id, thunkAPI) => {
  try {
    return await blogService.get(id);
  } catch (error) {
    return thunkAPI.rejectWithValue(messageFrom(error, "Error fetching blog"));
  }
});

// CREATE BLOG
export const createBlog = createAsyncThunk("blogs/createBlog", async (formData, thunkAPI) => {
  try {
    return await blogService.create(formData);
  } catch (error) {
    return thunkAPI.rejectWithValue(messageFrom(error, "Error creating blog"));
  }
});

// UPDATE BLOG
export const updateBlog = createAsyncThunk(
  "blogs/updateBlog",
  async ({ id, formData }, thunkAPI) => {
    try {
      return await blogService.update(id, formData);
    } catch (error) {
      return thunkAPI.rejectWithValue(messageFrom(error, "Error updating blog"));
    }
  }
);

// DELETE BLOG
export const deleteBlog = createAsyncThunk("blogs/deleteBlog", async (id, thunkAPI) => {
  try {
    await blogService.remove(id);
    return id;
  } catch (error) {
    return thunkAPI.rejectWithValue(messageFrom(error, "Error deleting blog"));
  }
});

// LIKE BLOG
export const likeBlog = createAsyncThunk("blogs/likeBlog", async (id, thunkAPI) => {
  try {
    return await blogService.like(id);
  } catch (error) {
    return thunkAPI.rejectWithValue(messageFrom(error, "Error liking blog"));
  }
});

// INITIAL STATE
const initialState = {
  loading: false,
  blogs: [],
  myBlogs: [],
  blog: null,
  error: null,
};

const mergePublicPost = (blogs, post) => {
  const without = blogs.filter((blog) => blog.id !== post.id);
  return post.status === "published" ? [post, ...without] : without;
};

// SLICE
const blogSlice = createSlice({
  name: "blogSlice",
  initialState,
  reducers: {
    clearBlogError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // GET MY BLOGS
    builder
      .addCase(getMyBlogs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getMyBlogs.fulfilled, (state, action) => {
        state.loading = false;
        state.myBlogs = action.payload;
      })
      .addCase(getMyBlogs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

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
        state.blogs = mergePublicPost(state.blogs, action.payload);
        state.myBlogs = [action.payload, ...state.myBlogs.filter((blog) => blog.id !== action.payload.id)];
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
        state.blogs = mergePublicPost(state.blogs, action.payload);
        state.myBlogs = state.myBlogs.map((blog) =>
          blog.id === action.payload.id ? action.payload : blog
        );
        if (state.blog?.id === action.payload.id) state.blog = action.payload;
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
        state.myBlogs = state.myBlogs.filter((blog) => blog.id !== action.payload);
        if (state.blog?.id === action.payload) state.blog = null;
      })
      .addCase(deleteBlog.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // LIKE BLOG
    builder.addCase(likeBlog.fulfilled, (state, action) => {
      if (state.blog && state.blog.id === action.payload.id) {
        state.blog.likes = action.payload.likes;
      }
      state.blogs = state.blogs.map((blog) =>
        blog.id === action.payload.id ? { ...blog, likes: action.payload.likes } : blog
      );
      state.myBlogs = state.myBlogs.map((blog) =>
        blog.id === action.payload.id ? { ...blog, likes: action.payload.likes } : blog
      );
    });
  },
});

export const { clearBlogError } = blogSlice.actions;
export default blogSlice.reducer;
