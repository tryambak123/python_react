import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import "./App.css";

import AppLayout from "./components/layout/AppLayout";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";

function ProtectedRoute({ children }) {
  const sessionExists = Boolean(localStorage.getItem("session"));
  return sessionExists ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <AppLayout>
      <Routes>
        <Route path="/login" element={<AuthPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AppLayout>
  );
}

export default App;
