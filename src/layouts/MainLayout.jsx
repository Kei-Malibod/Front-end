import { Box } from '@mui/material'
import { Outlet } from 'react-router-dom'
import Header from '../components/Header'

export default function MainLayout() {
  return <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
    <Header />
    <Box sx={{ flex: 1 }}><Outlet /></Box>
    <footer className="store-footer">A4 Express · Everyday finds, a universe of choices.</footer>
  </Box>
}
