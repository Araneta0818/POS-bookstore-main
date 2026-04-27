import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import SignIn from "./pages/SignIn";
import LogIn from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import StartPage from "./pages/Start";
import StockManager from "./pages/Stock";
import SalesPage from "./pages/Sales";
import SalesChartPage from "./pages/SalesChartPage";
import ProtectedRoute from "./compnents/ProtectedRoute";

import "./index.css";

export default function App() {
  const protectedRoutes = [
    {
      path: "/dashboard",
      element: <Dashboard />,
    },
    {
      path: "/stock",
      element: <StockManager />,
    },
    {
      path: "/sales",
      element: <SalesPage />,
    },
    {
      path: "/sales-chart",
      element: <SalesChartPage />,
    },
  ];

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<StartPage />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/login" element={<LogIn />} />

        {/* Protected Routes */}
        {protectedRoutes.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            element={
              <ProtectedRoute>
                {route.element}
              </ProtectedRoute>
            }
          />
        ))}

        {/* Catch-all Route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}