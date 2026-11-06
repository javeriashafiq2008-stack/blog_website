import { createBrowserRouter, RouterProvider } from "react-router";
import { Provider } from "react-redux";
import store from "./Components/store/store.js";
import Homepage from "./Components/Home/homepage";
import Register from "./Components/Pages/Authentication/register";
import Login from "./Components/Pages/Authentication/login";
import Root from "./Components/Root";
import CreateBlog from "./Components/Createblog.jsx";
import Singleblog from "./Components/Singleblog.jsx";
import BlogForm from "./Components/Blogform.jsx";
import ProtectedRoutes from "./Components/ProtectedRoutes.jsx";
import RoleProtectedRoute from "./Components/RoleProtectedRoute.jsx";
import AuthorDashboard from "./Components/Dashboards/AuthorDashboard.jsx";
import AdminDashboard from "./Components/Dashboards/AdminDashboard.jsx";
import UserProfile from "./Components/UserProfile.jsx";
import NotFound from "./Components/UI/NotFound.jsx";

function App() {
  const router = createBrowserRouter([
    {
      path: "/",
      Component: Root,
      children: [
        {
          index: true,
          Component: Homepage
        },
        {
          path: "register",
          Component: Register
        },
        {
          path: "login",
          Component: Login
        },
        {
          path: "blogs/:id",
          Component: Singleblog
        },
        {
          element: <ProtectedRoutes />,
          children: [
            {
              path: "profile",
              Component: UserProfile
            }
          ]
        },
        {
          element: <RoleProtectedRoute allowedRoles={["author", "admin"]} />,
          children: [
            {
              path: "create",
              Component: CreateBlog
            },
            {
              path: "edit/:id",
              element: <BlogForm mode="edit" />
            },
            {
              path: "author",
              Component: AuthorDashboard
            }
          ]
        },
        {
          element: <RoleProtectedRoute allowedRoles={["admin"]} />,
          children: [
            {
              path: "admin",
              Component: AdminDashboard
            }
          ]
        },
        {
          path: "*",
          Component: NotFound
        }
      ]
    }
  ]);

  return (
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  );
}

export default App
