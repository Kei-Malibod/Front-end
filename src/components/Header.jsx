import { AppBar, Box, Button, Stack, Toolbar, Typography } from '@mui/material'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Header() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  async function signOut() {
    try { await logout() } catch { /* Clear the local session even if the token has expired. */ }
    navigate('/login', { replace: true })
  }
  return <AppBar position="sticky" elevation={0} sx={{ bgcolor: '#191a3a', borderBottom: '1px solid rgba(255,255,255,.1)' }}>
    <Toolbar sx={{ width: 'min(1240px, 100%)', mx: 'auto', minHeight: { xs: 72, sm: 78 }, gap: 2 }}>
      <Box component={RouterLink} to="/" sx={{ color: 'inherit', flexGrow: 1, display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
        <Box aria-hidden="true" sx={{ display: 'grid', placeItems: 'center', flexShrink: 0, width: 39, height: 39, borderRadius: '12px', background: 'linear-gradient(135deg,#dd8e74,#9a78dc)', fontWeight: 900, letterSpacing: '-.05em' }}>A4</Box>
        <Box sx={{ minWidth: 0 }}><Typography variant="h6" sx={{ fontWeight: 850, lineHeight: 1.1 }}>A4 Express</Typography><Typography variant="caption" sx={{ opacity: .73, display: { xs: 'none', sm: 'block' }, letterSpacing: '.025em' }}>Everyday finds, a universe of choices.</Typography></Box>
      </Box>
      <Stack direction="row" alignItems="center" spacing={{ xs: .2, sm: 1 }}>
        {user ? <><Button component={RouterLink} to="/dashboard" color="inherit">Dashboard</Button><Button component={RouterLink} to="/" color="inherit">Shop</Button><Typography variant="body2" sx={{ display: { xs: 'none', md: 'block' }, opacity: .8 }}>{user.name}</Typography><Button color="inherit" onClick={signOut}>Sign out</Button></> : <><Button component={RouterLink} to="/login" color="inherit">Sign in</Button><Button component={RouterLink} to="/register" color="inherit">Register</Button></>}
      </Stack>
    </Toolbar>
  </AppBar>
}
