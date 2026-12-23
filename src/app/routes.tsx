import { lazy, Suspense } from "react";
import { Navigate, Route } from "react-router-dom";
import Layout from "../components/layout/Layout";
import Home from "../pages/Home";
import Destinations from "../pages/Destinations";
import Offers from "../pages/Offers";
import NotFound from "../pages/NotFound";
import Services from "../pages/Services";
import AdminLayout from "../pages/admin/AdminLayout";
import ProtectedRoute from "../features/auth/ProtectedRoute";

const AdminLogin = lazy(() => import("../pages/admin/AdminLogin"));
const AdminOffers = lazy(() => import("../pages/admin/AdminOffers"));

const AppRoutes = (
  <>
    <Route element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="destinations" element={<Destinations />} />
      <Route path="offers" element={<Offers />} />
      <Route path="services" element={<Services />} />
      <Route path="testimonials" element={<Navigate to="/services#reviews" replace />} />
      <Route path="*" element={<NotFound />} />
    </Route>
    <Route path="/admin" element={<Suspense fallback={<p role="status">Loading…</p>}><AdminLayout /></Suspense>}>
      <Route index element={<Navigate to="offers" replace />} />
      <Route path="login" element={<AdminLogin />} />
      <Route path="offers" element={<ProtectedRoute><AdminOffers /></ProtectedRoute>} />
    </Route>
  </>
);

export default AppRoutes;
