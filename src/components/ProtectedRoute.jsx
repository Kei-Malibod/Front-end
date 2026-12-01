import { CircularProgress, Stack } from '@mui/material'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Stack alignItems="center" sx={{ p: 8 }}><CircularProgress /></Stack>
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  return <Outlet />
}
