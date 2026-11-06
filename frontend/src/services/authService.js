import api from "../Components/Services/api";
import { demoApi, clearDemoToken } from "../demo/demoApi";
import { requestWithDemo, unwrap } from "./requestWithDemo";

export const authService = {
  register(payload) {
    return requestWithDemo({
      fallbackMessage: "Registration failed",
      fallbackOnNotFound: true,
      apiCall: async () => unwrap(await api.post("/users/register", payload)),
      demoCall: () => demoApi.register(payload),
    });
  },

  login(credentials) {
    return requestWithDemo({
      fallbackMessage: "Login failed",
      fallbackOnNotFound: true,
      apiCall: async () => unwrap(await api.post("/users/login", credentials)),
      demoCall: () => demoApi.login(credentials),
    });
  },

  me() {
    return requestWithDemo({
      fallbackMessage: "Session expired",
      apiCall: async () => unwrap(await api.get("/users/me")),
      demoCall: () => demoApi.getCurrentUser(),
    });
  },

  updateProfile(payload) {
    return requestWithDemo({
      fallbackMessage: "Failed to update profile",
      allowFallback: false,
      apiCall: async () => unwrap(await api.put("/users/profile", payload)),
      demoCall: () => demoApi.updateProfile(payload),
    });
  },

  uploadProfileImage(formData) {
    return requestWithDemo({
      fallbackMessage: "Failed to upload image",
      allowFallback: false,
      apiCall: async () => {
        const response = await api.put("/users/uploads", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        return response.data.data || { profileImage: response.data.imageUrl };
      },
      demoCall: () => demoApi.uploadProfileImage(formData),
    });
  },

  logout() {
    clearDemoToken();
  },
};

export default authService;
