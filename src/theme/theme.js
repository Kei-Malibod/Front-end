import { createTheme } from '@mui/material/styles'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#403286', dark: '#28205d', contrastText: '#ffffff' },
    secondary: { main: '#dc805c', contrastText: '#211b39' },
    background: { default: '#f5f4fa', paper: '#ffffff' },
    text: { primary: '#22213c', secondary: '#68687c' },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: 'Inter, "Segoe UI", Arial, sans-serif',
    h4: { fontWeight: 800, letterSpacing: '-0.035em' },
    h5: { fontWeight: 800, letterSpacing: '-0.025em' },
    h6: { fontWeight: 700, letterSpacing: '-0.015em' },
    button: { fontWeight: 700, textTransform: 'none' },
  },
  components: {
    MuiButton: { styleOverrides: { root: { borderRadius: 10 } } },
    MuiCard: { styleOverrides: { root: { border: '1px solid #e9e7f2', boxShadow: '0 12px 36px rgba(40,32,93,0.06)' } } },
  },
})

export default theme
