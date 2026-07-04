
import Header from './Header/Header'
import Footer from './Layout/Footer'
import { Outlet } from 'react-router'
import { Box } from '@mui/material'

function Root() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <Box component="main" sx={{ flex: 1 }}>
        <Outlet />
      </Box>
      <Footer />
    </Box>
  )
}

export default Root
