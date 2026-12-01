import { useState } from 'react'
import { Alert, Button, Card, CardContent, Stack, TextField, Typography } from '@mui/material'
import { Link as RouterLink, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { readableError } from '../api/products'

export default function LoginPage() {
  const { user, login } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/" replace />

  async function submit(event) {
    event.preventDefault()
    setBusy(true); setError('')
    try { await login({ email, password }); navigate(location.state?.from?.pathname || '/', { replace: true }) }
    catch (err) { setError(readableError(err)) }
    finally { setBusy(false) }
  }

  return <main className="page-container"><Card sx={{ maxWidth: 460, mx: 'auto' }}><CardContent sx={{ p: 4 }}>
    <Stack component="form" spacing={2} onSubmit={submit}>
      <Typography component="h1" variant="h4">Sign in</Typography>
      <Typography color="text.secondary">Manage products with your account.</Typography>
      <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
      <TextField label="Password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
      {error && <Alert severity="error">{error}</Alert>}
      <Button variant="contained" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
      <Button component={RouterLink} to="/register">Create an account</Button>
    </Stack>
  </CardContent></Card></main>
}
