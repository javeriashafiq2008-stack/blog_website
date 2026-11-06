import { useEffect } from "react";
import Header from './Header/Header'
import Footer from './Layout/Footer'
import DemoBanner from './UI/DemoBanner'
import { Outlet } from 'react-router'
import { Box } from '@mui/material'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCurrentUser } from './Features/authenticationSlice'
import PageLoader from './UI/PageLoader'

function Root() {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.authentication.authentication.token);
  const user = useSelector((state) => state.authentication.authentication.user);

  useEffect(() => {
    if (token && !user) {
      dispatch(fetchCurrentUser());
    }
  }, [dispatch, token, user]);

  if (token && !user) {
    return <PageLoader message="Restoring session..." />;
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <DemoBanner />
      <Box component="main" sx={{ flex: 1 }}>
        <Outlet />
      </Box>
      <Footer />
    </Box>
  )
}

export default Root
