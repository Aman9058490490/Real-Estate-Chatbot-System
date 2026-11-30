import { Navigate, Route, Routes } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import MyListingsPage from "./pages/MyListingsPage";
import PropertyFormPage from "./pages/PropertyFormPage";
import RegisterPage from "./pages/RegisterPage";
import ProtectedRoute from "./routes/ProtectedRoute";
import PublicOnlyRoute from "./routes/PublicOnlyRoute";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/listings" element={<MyListingsPage />} />
          <Route path="/properties/new" element={<PropertyFormPage mode="add" />} />
          <Route path="/properties/:id/edit" element={<PropertyFormPage mode="edit" />} />
        </Route>

        <Route path="*" element={<Navigate to="/listings" replace />} />
      </Routes>
    </AuthProvider>
  );
}
