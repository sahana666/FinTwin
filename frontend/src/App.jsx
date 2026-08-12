import { Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./components/layout/AppLayout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import AssetsLiabilities from "./pages/AssetsLiabilities";
import Goals from "./pages/Goals";
import Scenarios from "./pages/Scenarios";
import Insights from "./pages/Insights";
import Settings from "./pages/Settings";

function App() {
  return (
    <Routes>
      {/* =========================
          Public Routes
      ========================= */}

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      {/* =========================
          Protected Routes
      ========================= */}

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Dashboard />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/transactions"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Transactions />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/assets"
        element={
          <ProtectedRoute>
            <AppLayout>
              <AssetsLiabilities />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/goals"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Goals />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      {/* Primary scenario route */}
      <Route
        path="/simulator"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Scenarios />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      {/* Backward-compatible scenario route */}
      <Route
        path="/scenarios"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Scenarios />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/insights"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Insights />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Settings />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      {/* =========================
          Default Route
      ========================= */}

      <Route
        path="/"
        element={
          <Navigate
            to="/dashboard"
            replace
          />
        }
      />

      {/* =========================
          Unknown Routes
      ========================= */}

      <Route
        path="*"
        element={
          <Navigate
            to="/dashboard"
            replace
          />
        }
      />
    </Routes>
  );
}

export default App;