import { ChakraProvider, Box, Text, VStack, HStack, Button, useDisclosure, Link } from '@chakra-ui/react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { FiHome, FiCalendar, FiMessageSquare, FiUsers, FiBookOpen, FiSettings } from 'react-icons/fi';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import theme from './theme';
import CommunityPage from './pages/community/CommunityPage';
import ResourcesPage from './pages/resources/ResourcesPage';
import BookingsPage from './pages/bookings/BookingsPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import { AuthProvider } from './context/AuthContext';

// Create a client for React Query
const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ChakraProvider theme={theme}>
        <AuthProvider>
          <Router>
            <Box minH="100vh" bg="gray.50">
              <Layout>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/community" element={<CommunityPage />} />
                  <Route path="/resources" element={<ResourcesPage />} />
                  <Route path="/bookings" element={<BookingsPage />} />
                  <Route path="/admin" element={<AdminDashboardPage />} />
                </Routes>
              </Layout>
              <Toaster position="top-right" />
            </Box>
          </Router>
        </AuthProvider>
      </ChakraProvider>
    </QueryClientProvider>
  );
}

export default App;
