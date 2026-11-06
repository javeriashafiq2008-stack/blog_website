import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { authService } from "../../services/authService";

const messageFrom = (error, fallback) =>
  error?.message || (typeof error === "string" ? error : fallback);

export const userRegister = createAsyncThunk(
  "authentication/register",
  async (data, thunkApi) => {
    try {
      return await authService.register(data);
    } catch (error) {
      return thunkApi.rejectWithValue(messageFrom(error, "Error in Register Async Thunk"));
    }
  }
);

// Login Async Thunk
export const userLogin = createAsyncThunk(
  "authentication/login",
  async (credentials, thunkApi) => {
    try {
      return await authService.login(credentials);
    } catch (error) {
      return thunkApi.rejectWithValue(messageFrom(error, "Error From Login Asyncthunk"));
    }
  }
);

export const updateProfile = createAsyncThunk(
  "authentication/updateProfile",
  async (data, thunkApi) => {
    try {
      return await authService.updateProfile(data);
    } catch (error) {
      return thunkApi.rejectWithValue(messageFrom(error, "Failed to update profile"));
    }
  }
);

export const uploadProfileImage = createAsyncThunk(
  "authentication/uploadProfileImage",
  async (formData, thunkApi) => {
    try {
      return await authService.uploadProfileImage(formData);
    } catch (error) {
      return thunkApi.rejectWithValue(messageFrom(error, "Failed to upload image"));
    }
  }
);

export const fetchCurrentUser = createAsyncThunk(
  "authentication/fetchCurrentUser",
  async (_, thunkApi) => {
    try {
      return await authService.me();
    } catch (error) {
      return thunkApi.rejectWithValue(messageFrom(error, "Session expired"));
    }
  }
);

const initialState = {
  loading: false,
  authentication: {
    user: null,
    token: localStorage.getItem("token") || null,
    error: null,
  },
};

const authenticationSlice = createSlice({
  name: "authenticationSlice",
  initialState,
  reducers: {
    logout: (state) => {
      authService.logout();
      localStorage.removeItem("token");
      state.authentication.token = null;
      state.authentication.user = null;
      state.authentication.error = null;
    },
    clearAuthError: (state) => {
      state.authentication.error = null;
    },
  },
  extraReducers: (builder) => {
    // Register cases
    builder.addCase(userRegister.pending, (state) => {
      state.loading = true;
      state.authentication.error = null;
    });

    builder.addCase(userRegister.fulfilled, (state) => {
      state.loading = false;
      state.authentication.error = null;
    });

    builder.addCase(userRegister.rejected, (state, action) => {
      state.loading = false;
      state.authentication.error = action.payload;
    });

    // Login cases
    builder.addCase(userLogin.pending, (state) => {
      state.loading = true;
      state.authentication.error = null;
    });

    builder.addCase(userLogin.fulfilled, (state, action) => {
      state.loading = false;
      state.authentication.user = action.payload.user;
      state.authentication.token = action.payload.token;
      state.authentication.error = null;
      localStorage.setItem("token", action.payload.token);
    });

    builder.addCase(userLogin.rejected, (state, action) => {
      state.loading = false;
      state.authentication.error = action.payload;
    });

    builder.addCase(updateProfile.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(updateProfile.fulfilled, (state, action) => {
      state.loading = false;
      state.authentication.user = action.payload;
    });
    builder.addCase(updateProfile.rejected, (state, action) => {
      state.loading = false;
      state.authentication.error = action.payload;
    });

    builder.addCase(uploadProfileImage.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(uploadProfileImage.fulfilled, (state, action) => {
      state.loading = false;
      state.authentication.user = action.payload;
    });
    builder.addCase(uploadProfileImage.rejected, (state, action) => {
      state.loading = false;
      state.authentication.error = action.payload;
    });

    builder.addCase(fetchCurrentUser.pending, (state) => {
      state.loading = true;
    });

    builder.addCase(fetchCurrentUser.fulfilled, (state, action) => {
      state.loading = false;
      state.authentication.user = action.payload;
    });

    builder.addCase(fetchCurrentUser.rejected, (state) => {
      state.loading = false;
      authService.logout();
      localStorage.removeItem("token");
      state.authentication.token = null;
      state.authentication.user = null;
    });
  },
});

export const { logout, clearAuthError } = authenticationSlice.actions;
export default authenticationSlice.reducer;
