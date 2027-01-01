import { lazy, useEffect } from "react";
import { createBrowserRouter, RouterProvider } from "react-router";
import useAuth from "../../features/auth/hooks/useAuth";
const AuthenticationLayout = lazy(
  () => import("../layouts/AuthenticationLayout"),
);
const Login = lazy(() => import("../../features/auth/pages/Login"));
const Register = lazy(() => import("../../features/auth/pages/Register"));
const MainLayout = lazy(() => import("../layouts/MainLayout"));
const ProtectedMainLayout = lazy(
  () => import("../layouts/ProtectedMainLayout"),
);
const Dashboard = lazy(() => import("../../features/chat/pages/Dashboard"));
const ProtectedAuthLayout = lazy(
  () => import("../layouts/ProtectedAuthLayout"),
);

const AppRoute = () => {
  const { handleGetMe } = useAuth();
  useEffect(() => {
    handleGetMe();
  }, []);

  const allRoutes = createBrowserRouter([
    {
      path: "/",
      element: <ProtectedAuthLayout />,
      children: [
        {
          path: "",
          element: <AuthenticationLayout />,
          children: [
            {
              path: "",
              element: <Login />,
            },
            {
              path: "register",
              element: <Register />,
            },
          ],
        },
      ],
    },

    {
      path: "/dashboard",
      element: <ProtectedMainLayout />,
      children: [
        {
          path: "",
          element: <MainLayout />,
          children: [
            {
              path: "",
              element: <Dashboard />,
            },
          ],
        },
      ],
    },
  ]);

  return <RouterProvider router={allRoutes} />;
};

export default AppRoute;
