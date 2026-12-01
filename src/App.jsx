import { Route, Routes } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import ProtectedRoute from './components/ProtectedRoute'
import AdminRoute from './components/AdminRoute'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ProductListPage from './pages/ProductListPage'
import ProductDetailsPage from './pages/ProductDetailsPage'
import NotFoundPage from './pages/NotFoundPage'
import RoleDashboardPage from './pages/RoleDashboardPage'

export default function App() {
  return <Routes>
    <Route element={<MainLayout />}>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<ProductListPage />} />
        <Route path="/dashboard" element={<RoleDashboardPage />} />
        <Route path="/products/:id" element={<ProductDetailsPage />} />
        <Route element={<AdminRoute />}>
          <Route path="/products/manage" element={<ProductListPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Route>
  </Routes>
}
