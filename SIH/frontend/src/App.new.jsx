import { ChakraProvider, Box, Text, VStack, HStack, Button, useDisclosure } from '@chakra-ui/react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { FiHome, FiCalendar, FiMessageSquare, FiUsers, FiBookOpen, FiSettings } from 'react-icons/fi';

// ===== LAYOUT COMPONENTS =====
const Layout = ({ children }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  
  return (
    <Box minH="100vh" bg="gray.50">
      {/* Header */}
      <Box bg="blue.500" color="white" p={4}>
        <HStack justify="space-between">
          <Text fontWeight="bold" fontSize="xl">MindGarden</Text>
          <Button size="sm" onClick={onOpen}>
            ☰
          </Button>
        </HStack>
      </Box>

      {/* Main Content */}
      <Box p={4}>
        {children}
      </Box>

      {/* Sidebar */}
      <Box
        as="aside"
        position="fixed"
        top={0}
        left={0}
        h="100vh"
        w="250px"
        bg="white"
        boxShadow="md"
        transform={isOpen ? 'translateX(0)' : 'translateX(-100%)'}
        transition="transform 0.3s ease-in-out"
        zIndex={10}
      >
        <VStack p={4} align="stretch" spacing={4} mt={8}>
          <NavLink to="/" icon={<FiHome />}>
            Home
          </NavLink>
          <NavLink to="/mood" icon="😊">
            Mood Tracker
          </NavLink>
          <NavLink to="/community" icon={<FiUsers />}>
            Community
          </NavLink>
          <NavLink to="/resources" icon={<FiBookOpen />}>
            Resources
          </NavLink>
          <NavLink to="/bookings" icon={<FiCalendar />}>
            Bookings
          </NavLink>
          <NavLink to="/chat" icon={<FiMessageSquare />}>
            Chat Support
          </NavLink>
          <NavLink to="/settings" icon={<FiSettings />}>
            Settings
          </NavLink>
        </VStack>
      </Box>
    </Box>
  );
};

const NavLink = ({ to, icon, children }) => (
  <Button
    as={Link}
    to={to}
    variant="ghost"
    justifyContent="flex-start"
    leftIcon={typeof icon === 'string' ? <Box>{icon}</Box> : icon}
  >
    {children}
  </Button>
);

// ===== PAGE COMPONENTS =====
const HomePage = () => (
  <div>
    <Text fontSize="2xl" fontWeight="bold" mb={4}>Welcome to MindGarden</Text>
    <Text>Your mental health companion</Text>
    
    <VStack mt={8} spacing={6} align="stretch">
      <FeatureCard
        title="Mood Tracking"
        description="Track your daily mood and emotions"
        to="/mood"
      />
      <FeatureCard
        title="Community Support"
        description="Connect with others on similar journeys"
        to="/community"
      />
      <FeatureCard
        title="Professional Help"
        description="Book sessions with licensed therapists"
        to="/bookings"
      />
    </VStack>
  </div>
);

const FeatureCard = ({ title, description, to }) => (
  <Box 
    as={Link}
    to={to}
    p={4} 
    borderWidth="1px" 
    borderRadius="lg" 
    _hover={{ bg: 'gray.100' }}
  >
    <Text fontWeight="bold">{title}</Text>
    <Text color="gray.600">{description}</Text>
  </Box>
);

// Placeholder components for other pages
const MoodPage = () => <PagePlaceholder title="Mood Tracker" />;
const CommunityPage = () => <PagePlaceholder title="Community" />;
const ResourcesPage = () => <PagePlaceholder title="Resources" />;
const BookingsPage = () => <PagePlaceholder title="Bookings" />;
const ChatPage = () => <PagePlaceholder title="Chat Support" />;
const SettingsPage = () => <PagePlaceholder title="Settings" />;

const PagePlaceholder = ({ title }) => (
  <Box>
    <Text fontSize="2xl" fontWeight="bold" mb={4}>{title}</Text>
    <Text color="gray.500">This is a placeholder for the {title.toLowerCase()} page.</Text>
    <Text color="gray.500" mt={2}>TODO: Implement {title} functionality</Text>
  </Box>
);

// ===== MAIN APP COMPONENT =====
function App() {
  return (
    <ChakraProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/mood" element={<MoodPage />} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="/resources" element={<ResourcesPage />} />
            <Route path="/bookings" element={<BookingsPage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </Layout>
      </Router>
    </ChakraProvider>
  );
}

export default App;
