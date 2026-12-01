import { useState } from 'react'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField } from '@mui/material'
import api from '../api/axios'
import { readableError } from '../api/products'

export default function LoginDialog({ open, onClose, onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { data } = await api.post('/login', { email, password })
      sessionStorage.setItem('api_token', data.token)
      onLogin(data.user)
      setPassword('')
      onClose()
    } catch (err) { setError(readableError(err)) }
    finally { setBusy(false) }
  }

  return <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
    <form onSubmit={submit}><DialogTitle>Seller sign in</DialogTitle><DialogContent>
      <Stack spacing={2} sx={{ mt: 1 }}>
        <TextField label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required fullWidth />
        <TextField label="Password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required fullWidth />
        {error && <Alert severity="error">{error}</Alert>}
      </Stack>
    </DialogContent><DialogActions sx={{ p: 2 }}><Button onClick={onClose}>Cancel</Button><Button type="submit" variant="contained" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button></DialogActions></form>
  </Dialog>
}
