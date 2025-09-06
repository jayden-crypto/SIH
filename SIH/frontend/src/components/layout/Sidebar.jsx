import { Box, VStack, Link as ChakraLink, Icon, Text, Divider, useColorModeValue } from '@chakra-ui/react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { FiHome, FiCompass, FiMessageSquare, FiCalendar, FiUsers, FiSettings } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const SidebarItem = ({ icon, children, to, isActive }) => {
  const activeBg = useColorModeValue('brand.100', 'brand.700');
  const activeColor = useColorModeValue('brand.700', 'white');
  const hoverBg = useColorModeValue('gray.100', 'gray.700');
  
  return (
    <ChakraLink
      as={RouterLink}
      to={to}
      w="100%"
      display="flex"
      alignItems="center"
      px={4}
      py={3}
      borderRadius="md"
      bg={isActive ? activeBg : 'transparent'}
      color={isActive ? activeColor : 'inherit'}
      _hover={{
        textDecoration: 'none',
        bg: isActive ? activeBg : hoverBg,
      }}
      transition="all 0.2s"
      fontWeight={isActive ? 'semibold' : 'normal'}
    >
      <Icon as={icon} mr={3} fontSize="xl" />
      <Text>{children}</Text>
    </ChakraLink>
  );
};

const Sidebar = () => {
  const location = useLocation();
  const { user } = useAuth();
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');

  const isActive = (path) => {
    return location.pathname.startsWith(path);
  };

  return (
    <Box
      as="aside"
      position="fixed"
      left={0}
      top="64px"
      w={{ base: '0', md: '240px' }}
      h="calc(100vh - 64px)"
      bg={bgColor}
      borderRight="1px"
      borderColor={borderColor}
      overflowY="auto"
      transition="all 0.3s"
      zIndex={5}
    >
      <VStack spacing={1} p={4} align="stretch">
        <SidebarItem icon={FiHome} to="/dashboard" isActive={isActive('/dashboard')}>
          Dashboard
        </SidebarItem>
        
        <SidebarItem 
          icon={FiMessageSquare} 
          to="/chat" 
          isActive={isActive('/chat')}
        >
          Chat Support
        </SidebarItem>
        
        <SidebarItem 
          icon={FiCalendar} 
          to="/bookings" 
          isActive={isActive('/bookings')}
        >
          My Bookings
        </SidebarItem>
        
        <SidebarItem 
          icon={FiUsers} 
          to="/community" 
          isActive={isActive('/community')}
        >
          Community
        </SidebarItem>
        
        <SidebarItem 
          icon={FiCompass} 
          to="/resources" 
          isActive={isActive('/resources')}
        >
          Resources
        </SidebarItem>
        
        {user?.role === 'admin' && (
          <>
            <Divider my={2} />
            <Text 
              px={4} 
              pt={2} 
              pb={1} 
              fontSize="xs" 
              fontWeight="bold" 
              color="gray.500"
              textTransform="uppercase"
              letterSpacing="wider"
            >
              Admin
            </Text>
            <SidebarItem 
              icon={FiSettings} 
              to="/admin" 
              isActive={isActive('/admin')}
            >
              Admin Dashboard
            </SidebarItem>
          </>
        )}
      </VStack>
    </Box>
  );
};

export default Sidebar;
