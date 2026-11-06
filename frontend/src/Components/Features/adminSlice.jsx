import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { adminService } from "../../services/adminService";

const messageFrom = (error, fallback) =>
  error?.message || (typeof error === "string" ? error : fallback);

export const fetchAllUsers = createAsyncThunk("admin/fetchAllUsers", async (_, thunkApi) => {
  try {
    return await adminService.listUsers();
  } catch (error) {
    return thunkApi.rejectWithValue(messageFrom(error, "Failed to load users"));
  }
});

export const updateUserRole = createAsyncThunk(
  "admin/updateUserRole",
  async ({ id, role }, thunkApi) => {
    try {
      return await adminService.updateUserRole(id, role);
    } catch (error) {
      return thunkApi.rejectWithValue(messageFrom(error, "Failed to update role"));
    }
  }
);

export const deleteUser = createAsyncThunk("admin/deleteUser", async (id, thunkApi) => {
  try {
    await adminService.deleteUser(id);
    return id;
  } catch (error) {
    return thunkApi.rejectWithValue(messageFrom(error, "Failed to delete user"));
  }
});

export const fetchAdminStats = createAsyncThunk("admin/fetchStats", async (_, thunkApi) => {
  try {
    return await adminService.stats();
  } catch (error) {
    return thunkApi.rejectWithValue(messageFrom(error, "Failed to load stats"));
  }
});

export const fetchAllBlogsAdmin = createAsyncThunk(
  "admin/fetchAllBlogs",
  async (_, thunkApi) => {
    try {
      return await adminService.allBlogs();
    } catch (error) {
      return thunkApi.rejectWithValue(messageFrom(error, "Failed to load posts"));
    }
  }
);

export const adminDeleteBlog = createAsyncThunk("admin/deleteBlog", async (id, thunkApi) => {
  try {
    await adminService.deleteBlog(id);
    return id;
  } catch (error) {
    return thunkApi.rejectWithValue(messageFrom(error, "Failed to delete post"));
  }
});

const adminSlice = createSlice({
  name: "admin",
  initialState: {
    loading: false,
    users: [],
    adminBlogs: [],
    stats: null,
    error: null,
  },
  reducers: {
    clearAdminError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const pending = (state) => {
      state.loading = true;
      state.error = null;
    };
    const rejected = (state, action) => {
      state.loading = false;
      state.error = action.payload;
    };

    builder
      .addCase(fetchAllUsers.pending, pending)
      .addCase(fetchAllUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addCase(fetchAllUsers.rejected, rejected)

      .addCase(updateUserRole.fulfilled, (state, action) => {
        state.users = state.users.map((user) =>
          user.userid === action.payload.userid ? action.payload : user
        );
      })
      .addCase(updateUserRole.rejected, rejected)

      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter((user) => user.userid !== action.payload);
        state.adminBlogs = state.adminBlogs.filter((blog) => blog.userid !== action.payload);
      })
      .addCase(deleteUser.rejected, rejected)

      .addCase(fetchAdminStats.pending, pending)
      .addCase(fetchAdminStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchAdminStats.rejected, rejected)

      .addCase(fetchAllBlogsAdmin.pending, pending)
      .addCase(fetchAllBlogsAdmin.fulfilled, (state, action) => {
        state.loading = false;
        state.adminBlogs = action.payload;
      })
      .addCase(fetchAllBlogsAdmin.rejected, rejected)

      .addCase(adminDeleteBlog.fulfilled, (state, action) => {
        state.adminBlogs = state.adminBlogs.filter((blog) => blog.id !== action.payload);
      })
      .addCase(adminDeleteBlog.rejected, rejected);
  },
});

export const { clearAdminError } = adminSlice.actions;
export default adminSlice.reducer;
