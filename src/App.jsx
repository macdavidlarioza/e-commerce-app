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
import CheckoutPage from './pages/customer/CheckoutPage';
import OrderSuccessPage from './pages/customer/OrderSuccessPage';
import OrdersPage from './pages/customer/OrdersPage';
import OrderDetailPage from './pages/customer/OrderDetailPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import VerifyOtpPage from './pages/auth/VerifyOtpPage';

export default function App() {
  const { user } = useAuth();

  // Smart fallback: unknown routes go to the right place per role
  const fallback = !user ? '/' : user.role === 'ADMIN' ? '/admin' : '/store';

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to={user.role === 'ADMIN' ? '/admin' : '/store'} replace /> : <AuthPage />}
      />

      {/* Public landing page */}
      <Route path="/" element={<LandingPage />} />

      {/* Customer routes */}
      <Route path="/store" element={
        <RequireCustomer><StorefrontPage /></RequireCustomer>
      } />
      <Route path="/products/:slug" element={
        <RequireCustomer><ProductDetailPage /></RequireCustomer>
      } />
      <Route path="/cart" element={
        <RequireCustomer><CartPage /></RequireCustomer>
      } />
      <Route path="/checkout" element={
        <RequireCustomer><CheckoutPage /></RequireCustomer>
      } />
      <Route path="/order-success" element={
        <RequireCustomer><OrderSuccessPage /></RequireCustomer>
      } />
      <Route path="/profile" element={
        <RequireCustomer><ProfilePage /></RequireCustomer>
      } />
      <Route path="/orders" element={
        <RequireCustomer><OrdersPage /></RequireCustomer>
      } />
      <Route path="/orders/:id" element={
        <RequireCustomer><OrderDetailPage /></RequireCustomer>
      } />

      {/* Admin routes */}
      <Route path="/admin" element={
        <RequireAdmin><AdminDashboardPage /></RequireAdmin>
      } />
      <Route path="/admin/categories" element={
        <RequireAdmin><AdminCategoriesPage /></RequireAdmin>
      } />
      <Route path="/admin/orders" element={
        <RequireAdmin><AdminOrdersPage /></RequireAdmin>
      } />
      <Route path="/admin/products" element={
        <RequireAdmin><AdminProductsPage /></RequireAdmin>
      } />

      {/* Catch-all — smart redirect based on role */}
      <Route path="*" element={<Navigate to={fallback} replace />} />

      <Route path="/verify-otp" element={<VerifyOtpPage />} />
    </Routes>
  );
}