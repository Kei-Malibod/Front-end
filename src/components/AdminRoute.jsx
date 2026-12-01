import { Alert, Button } from '@mui/material'
import { Link as RouterLink, Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AdminRoute() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <main className="page-container"><Alert severity="error">Only administrators may manage products.</Alert><Button component={RouterLink} to="/" sx={{ mt: 2 }}>Back to catalog</Button></main>
  return <Outlet />
}
