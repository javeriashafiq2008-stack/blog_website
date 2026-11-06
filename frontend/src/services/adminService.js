import api from "../Components/Services/api";
import { demoApi } from "../demo/demoApi";
import { requestWithDemo, unwrap } from "./requestWithDemo";

export const adminService = {
  listUsers() {
    return requestWithDemo({
      fallbackMessage: "Failed to load users",
      fallbackOnNotFound: true,
      apiCall: async () => unwrap(await api.get("/users/")),
      demoCall: () => demoApi.listUsers(),
    });
  },

  updateUserRole(id, role) {
    return requestWithDemo({
      fallbackMessage: "Failed to update role",
      allowFallback: false,
      apiCall: async () => unwrap(await api.put(`/users/${id}`, { role })),
      demoCall: () => demoApi.updateUserRole(id, role),
    });
  },

  deleteUser(id) {
    return requestWithDemo({
      fallbackMessage: "Failed to delete user",
      allowFallback: false,
      apiCall: async () => unwrap(await api.delete(`/users/${id}`)),
      demoCall: () => demoApi.deleteUser(id),
    });
  },

  stats() {
    return requestWithDemo({
      fallbackMessage: "Failed to load stats",
      fallbackOnNotFound: true,
      apiCall: async () => unwrap(await api.get("/blogs/stats")),
      demoCall: () => demoApi.getStats(),
    });
  },

  allBlogs() {
    return requestWithDemo({
      fallbackMessage: "Failed to load posts",
      fallbackOnNotFound: true,
      apiCall: async () => unwrap(await api.get("/blogs/admin/all")),
      demoCall: () => demoApi.listAllBlogs(),
    });
  },

  deleteBlog(id) {
    return requestWithDemo({
      fallbackMessage: "Failed to delete post",
      allowFallback: false,
      apiCall: async () => unwrap(await api.delete(`/blogs/${id}`)),
      demoCall: () => demoApi.deleteBlog(id),
    });
  },
};

export default adminService;
