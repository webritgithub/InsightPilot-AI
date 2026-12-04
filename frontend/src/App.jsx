
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import Dashboard from "./pages/Dashboard";
import Assistant from "./pages/Assistant";


function App() {

  return (
    <BrowserRouter>

      <Routes>

        {/* Shared Application Layout */}
        <Route path="/" element={<MainLayout />}>

          {/* Default Page */}
          <Route
            index
            element={<Navigate to="/dashboard" replace />}
          />

          {/* Dashboard */}
          <Route
            path="dashboard"
            element={<Dashboard />}
          />

          <Route
            path="assistant"
            element={<Assistant />}
          />

        </Route>

      </Routes>

    </BrowserRouter>
  );

}

export default App;
