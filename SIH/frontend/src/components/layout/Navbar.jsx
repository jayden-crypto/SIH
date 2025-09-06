import { useState, useEffect } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Box,
  Flex,
  HStack,
  IconButton,
  Button,
  useDisclosure,
  useColorModeValue,
  Stack,
  useColorMode,
  Text,
  Avatar,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  MenuDivider,
} from '@chakra-ui/react';
import { HamburgerIcon, CloseIcon, MoonIcon, SunIcon } from '@chakra-ui/icons';
import { FiLogOut, FiUser, FiSettings } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const NavLink = ({ children, to }) => (
  <Button
    as={RouterLink}
    to={to}
    px={2}
    py={1}
    rounded={'md'}
    variant="ghost"
    _hover={{
      textDecoration: 'none',
      bg: useColorModeValue('gray.200', 'gray.700'),
    }}
  >
    {children}
  </Button>
);

const Navbar = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { colorMode, toggleColorMode } = useColorMode();
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const publicLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Login', path: '/login' },
    { name: 'Register', path: '/register' },
  ];

  const authLinks = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Community', path: '/community' },
    { name: 'Resources', path: '/resources' },
    { name: 'Bookings', path: '/bookings' },
  ];

  const adminLinks = [
    { name: 'Admin', path: '/admin' },
  ];

  const links = isAuthenticated ? authLinks : publicLinks;
  
  if (isAuthenticated && user?.role === 'admin') {
    links.push(...adminLinks);
  }

  return (
    <Box bg={useColorModeValue('white', 'gray.900')} px={4} boxShadow="sm" position="fixed" w="100%" zIndex={10}>
      <Flex h={16} alignItems={'center'} justifyContent={'space-between'} maxW="container.xl" mx="auto">
        <IconButton
          size={'md'}
          icon={isOpen ? <CloseIcon /> : <HamburgerIcon />}
          aria-label={'Open Menu'}
          display={{ md: 'none' }}
          onClick={isOpen ? onClose : onOpen}
        />
        <HStack spacing={8} alignItems={'center'}>
          <RouterLink to="/">
            <Text fontWeight="bold" fontSize="xl" color={useColorModeValue('brand.600', 'brand.200')}>
              MindGarden
            </Text>
          </RouterLink>
          <HStack as={'nav'} spacing={4} display={{ base: 'none', md: 'flex' }}>
            {links.map((link) => (
              <NavLink key={link.name} to={link.path}>
                {link.name}
              </NavLink>
            ))}
          </HStack>
        </HStack>

        <Flex alignItems={'center'}>          
          <IconButton
            size="md"
            variant="ghost"
            aria-label="Toggle color mode"
            icon={colorMode === 'light' ? <MoonIcon /> : <SunIcon />}
            onClick={toggleColorMode}
            mr={2}
          />
          
          {isAuthenticated ? (
            <Menu>
              <MenuButton
                as={Button}
                rounded={'full'}
                variant={'link'}
                cursor={'pointer'}
                minW={0}
              >
                <Avatar
                  size={'sm'}
                  name={user?.username}
                  src={user?.avatar}
                  bg={useColorModeValue('brand.500', 'brand.200')}
                  color={useColorModeValue('white', 'gray.800')}
                />
              </MenuButton>
              <MenuList>
                <MenuItem icon={<FiUser />} as={RouterLink} to="/profile">
                  Profile
                </MenuItem>
                <MenuItem icon={<FiSettings />} as={RouterLink} to="/settings">
                  Settings
                </MenuItem>
                <MenuDivider />
                <MenuItem icon={<FiLogOut />} onClick={handleLogout}>
                  Logout
                </MenuItem>
              </MenuList>
            </Menu>
          ) : (
            <HStack spacing={2}>
              <Button as={RouterLink} to="/login" variant="ghost">
                Sign in
              </Button>
              <Button
                as={RouterLink}
                to="/register"
                colorScheme="brand"
                display={{ base: 'none', md: 'inline-flex' }}
              >
                Sign up
              </Button>
            </HStack>
          )}
        </Flex>
      </Flex>

      {isOpen ? (
        <Box pb={4} display={{ md: 'none' }}>
          <Stack as={'nav'} spacing={4}>
            {links.map((link) => (
              <NavLink key={link.name} to={link.path} onClick={onClose}>
                {link.name}
              </NavLink>
            ))}
            {!isAuthenticated && (
              <Button as={RouterLink} to="/register" colorScheme="brand" w="full" mt={2}>
                Sign up
              </Button>
            )}
          </Stack>
        </Box>
      ) : null}
    </Box>
  );
};

export default Navbar;
