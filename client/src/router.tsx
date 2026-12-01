import { createBrowserRouter, Navigate } from "react-router";
import { AppLayout } from "@/components/app-layout";
import { LoginPage } from "@/features/auth/login-page";
import { RegisterPage } from "@/features/auth/register-page";
import { GuestOnly, RequireSession } from "@/features/auth/route-guards";
import { DashboardPage } from "@/features/dashboard/dashboard-page";

export const router = createBrowserRouter([
  {
    element: <GuestOnly />,
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
    ],
  },
  {
    element: <RequireSession />,
    children: [
      {
        element: <AppLayout />,
        children: [{ path: "/", element: <DashboardPage /> }],
      },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);
