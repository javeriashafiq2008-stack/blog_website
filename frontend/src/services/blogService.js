import api from "../Components/Services/api";
import { demoApi } from "../demo/demoApi";
import { requestWithDemo, unwrap } from "./requestWithDemo";

const listUrl = "/blogs";

export const blogService = {
  list(params = {}) {
    return requestWithDemo({
      fallbackMessage: "Failed to load stories",
      fallbackOnNotFound: true,
      apiCall: async () => unwrap(await api.get(listUrl, { params })),
      demoCall: () => demoApi.listBlogs(params),
    });
  },

  get(id) {
    return requestWithDemo({
      fallbackMessage: "Failed to load this story",
      apiCall: async () => unwrap(await api.get(`${listUrl}/${id}`)),
      demoCall: () => demoApi.getBlog(id),
    });
  },

  like(id) {
    return requestWithDemo({
      fallbackMessage: "Failed to like this story",
      apiCall: async () => unwrap(await api.post(`${listUrl}/${id}/like`)),
      demoCall: () => demoApi.likeBlog(id),
    });
  },

  mine() {
    return requestWithDemo({
      fallbackMessage: "Failed to load your stories",
      fallbackOnNotFound: true,
      apiCall: async () => unwrap(await api.get(`${listUrl}/mine`)),
      demoCall: () => demoApi.listMyBlogs(),
    });
  },

  create(formData) {
    return requestWithDemo({
      fallbackMessage: "Failed to publish this story",
      allowFallback: false,
      apiCall: async () =>
        unwrap(
          await api.post(listUrl, formData, {
            headers: { "Content-Type": "multipart/form-data" },
          })
        ),
      demoCall: () => demoApi.createBlog(formData),
    });
  },

  update(id, formData) {
    return requestWithDemo({
      fallbackMessage: "Failed to update this story",
      allowFallback: false,
      apiCall: async () =>
        unwrap(
          await api.patch(`${listUrl}/${id}`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
          })
        ),
      demoCall: () => demoApi.updateBlog(id, formData),
    });
  },

  remove(id) {
    return requestWithDemo({
      fallbackMessage: "Failed to delete this story",
      allowFallback: false,
      apiCall: async () => unwrap(await api.delete(`${listUrl}/${id}`)),
      demoCall: () => demoApi.deleteBlog(id),
    });
  },
};

export default blogService;
