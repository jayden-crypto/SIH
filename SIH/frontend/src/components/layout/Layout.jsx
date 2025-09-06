import { Box, Container, useColorMode, useColorModeValue } from '@chakra-ui/react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { useAuth } from '../../context/AuthContext';

const Layout = () => {
  const { isAuthenticated } = useAuth();
  const { colorMode } = useColorMode();
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  if (!isAuthenticated) {
    return (
      <Box minH="100vh" bg={bgColor}>
        <Navbar />
        <Box as="main" pt="16">
          <Outlet />
        </Box>
      </Box>
    );
  }

  return (
    <Box minH="100vh" bg={bgColor}>
      <Navbar />
      <Box as="main" pt="16" pl={{ base: 0, md: '240px' }}>
        <Sidebar />
        <Container maxW="container.xl" py={8}>
          <Box 
            bg={colorMode === 'light' ? 'white' : 'gray.800'}
            borderRadius="lg"
            p={6}
            boxShadow="sm"
            borderWidth="1px"
            borderColor={borderColor}
          >
            <Outlet />
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default Layout;
