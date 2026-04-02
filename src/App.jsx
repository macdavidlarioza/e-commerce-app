import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { RequireAdmin, RequireCustomer } from './routes/ProtectedRoute';
import AuthPage from './pages/auth/AuthPage';
import LandingPage from './pages/customer/LandingPage';
import StorefrontPage from './pages/customer/StorefrontPage';
import ProductDetailPage from './pages/customer/ProductDetailPage';
import CartPage from './pages/customer/CartPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import ProfilePage from './pages/customer/ProfilePage';

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to={user.role === 'ADMIN' ? '/admin' : '/store'} replace /> : <AuthPage />}
      />

      {/* Landing page — public, no login required */}
      <Route path="/" element={<LandingPage />} />

      {/* Storefront — requires login */}
      <Route path="/store" element={
        <RequireCustomer><StorefrontPage /></RequireCustomer>
      } />

      <Route path="/products/:slug" element={
        <RequireCustomer><ProductDetailPage /></RequireCustomer>
      } />

      <Route path="/cart" element={
        <RequireCustomer><CartPage /></RequireCustomer>
      } />

      <Route path="/profile" element={
        <RequireCustomer><ProfilePage /></RequireCustomer>
      } />

      <Route path="/admin" element={
        <RequireAdmin><AdminDashboardPage /></RequireAdmin>
      } />

      <Route path="/admin/categories" element={
        <RequireAdmin><AdminCategoriesPage /></RequireAdmin>
      } />

      <Route path="/admin/products" element={
        <RequireAdmin><AdminProductsPage /></RequireAdmin>
      } />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}