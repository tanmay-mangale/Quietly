import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Page404 from "./pages/Page404";
import FormPage from "./pages/FormPage";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/home" element={<LandingPage />} />
        <Route path="/form" element={<FormPage />} />

        {/* Admin */}
        <Route path="/onlyAdmin" element={<AdminLogin />} />
        <Route path="/onlyAdmin/dashboard" element={<AdminDashboard />} />

        <Route path="*" element={<Page404 />} />
      </Routes>
    </Router>
  );
}
