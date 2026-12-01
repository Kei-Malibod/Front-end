import { useState } from 'react'
import { Alert, Button, Card, CardContent, Stack, TextField, Typography } from '@mui/material'
import { Link as RouterLink, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { readableError } from '../api/products'

export default function RegisterPage() {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/" replace />

  function change(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })) }
  async function submit(event) {
    event.preventDefault()
    if (form.password.length < 8) { setError('Password must contain at least eight characters.'); return }
    if (form.password !== form.password_confirmation) { setError('Passwords do not match.'); return }
    setBusy(true); setError('')
    try { await register(form); navigate('/', { replace: true }) }
    catch (err) { setError(readableError(err)) }
    finally { setBusy(false) }
  }

  return <main className="page-container"><Card sx={{ maxWidth: 460, mx: 'auto' }}><CardContent sx={{ p: 4 }}>
    <Stack component="form" spacing={2} onSubmit={submit}>
      <Typography component="h1" variant="h4">Create account</Typography>
      <Typography color="text.secondary">New accounts can browse products. Administrators manage the catalog.</Typography>
      <TextField label="Name" name="name" value={form.name} onChange={change} required />
      <TextField label="Email" name="email" type="email" value={form.email} onChange={change} required />
      <TextField label="Password" name="password" type="password" autoComplete="new-password" value={form.password} onChange={change} required />
      <TextField label="Confirm password" name="password_confirmation" type="password" autoComplete="new-password" value={form.password_confirmation} onChange={change} required />
      {error && <Alert severity="error">{error}</Alert>}
      <Button variant="contained" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Register'}</Button>
      <Button component={RouterLink} to="/login">Already have an account? Sign in</Button>
    </Stack>
  </CardContent></Card></main>
}
